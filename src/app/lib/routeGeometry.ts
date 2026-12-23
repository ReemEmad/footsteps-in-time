// Both layouts run top to bottom. "full" spans the screen beside the text;
// "compact" sits in the upper part of a portrait screen, above the text.
export type RouteLayout = "full" | "compact";
type Point = [number, number];

export interface Route {
  viewBox: { width: number; height: number };
  d: string;
  nodes: Point[];
  pointAt: (fraction: number) => Point;
  // Turns a position counted in milestones (1.5 is halfway between the second
  // and third) into a 0-1 fraction of the path length.
  fractionAt: (position: number) => number;
}

interface RouteOptions {
  seed: string;
  count: number;
  layout: RouteLayout;
  amplitude?: number;
  shift?: number;
  hairpins?: boolean;
}

interface LayoutSpec {
  width: number;
  height: number;
  main0: number;
  main1: number;
  cross0: number;
  cross1: number;
}

// "main" runs down the screen and "cross" across it. In "compact" the route
// stays in the top ~55% so the text below never covers a waypoint.
const LAYOUTS: Record<RouteLayout, LayoutSpec> = {
  full: { width: 900, height: 1600, main0: 150, main1: 1420, cross0: 200, cross1: 700 },
  compact: { width: 900, height: 1600, main0: 150, main1: 880, cross0: 170, cross1: 730 },
};

const SAMPLES_PER_SEGMENT = 24;
const MAX_HANDLE = 0.4;

// An S-bend that doubles back, as [along, across] fractions of one segment.
// "across" only ever increases, so the bend cannot cross itself.
const HAIRPIN: Point[] = [
  [0.5, 0.06],
  [0.76, 0.24],
  [0.62, 0.48],
  [0.28, 0.58],
  [0.24, 0.84],
  [0.58, 0.95],
];
const HAIRPIN_CHANCE = 0.35;

function cubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ];
}

const fmt = (n: number) => n.toFixed(1);
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

// A seeded generator (string hash feeding mulberry32): the same seed always
// draws the same route.
function createRandom(seed: string) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  }
  return (min = 0, max = 1) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}

type Random = ReturnType<typeof createRandom>;

// Milestones and wiggles are laid out as [main, cross] pairs: main runs along
// the direction of travel, cross is at right angles to it.
function placeNodes(count: number, spec: LayoutSpec, random: Random): Point[] {
  const band = spec.cross1 - spec.cross0;
  const spacing = count > 1 ? (spec.main1 - spec.main0) / (count - 1) : 0;
  let cross = random(spec.cross0, spec.cross1);

  return Array.from({ length: count }, (_, i) => {
    if (count === 1) return [(spec.main0 + spec.main1) / 2, cross];
    const isEnd = i === 0 || i === count - 1;
    const jitter = isEnd ? 0 : random(-0.22, 0.22) * spacing;
    if (i > 0) {
      const move = random(0.15, 0.7) * band * (random() < 0.5 ? -1 : 1);
      const outside = cross + move < spec.cross0 || cross + move > spec.cross1;
      cross = clamp(outside ? cross - move : cross + move, spec.cross0, spec.cross1);
    }
    return [spec.main0 + spacing * i + jitter, cross];
  });
}

// The points the line passes through between two milestones.
function wander(
  a: Point,
  b: Point,
  spec: LayoutSpec,
  random: Random,
  hairpins: boolean,
): Point[] {
  const span = b[0] - a[0];
  const rise = b[1] - a[1];
  const band = spec.cross1 - spec.cross0;
  const length = spec.main1 - spec.main0;

  // A hairpin needs room, or its two turns merge into a blot.
  const roomy = span > length * 0.16 && Math.abs(rise) > band * 0.35;
  if (hairpins && roomy && random() < HAIRPIN_CHANCE) {
    return HAIRPIN.map(([along, across]) => [a[0] + span * along, a[1] + rise * across]);
  }

  const bends = Math.max(1, Math.min(3, Math.floor(span / (length * 0.08))));
  const swing = Math.min(band * 0.2, span * 0.3);
  let side = random() < 0.5 ? -1 : 1;

  return Array.from({ length: bends }, (_, i) => {
    const t = (i + 1 + random(-0.2, 0.2)) / (bends + 1);
    const cross = a[1] + rise * t + side * random(0.3, 1) * swing;
    side = -side;
    return [a[0] + span * t, clamp(cross, spec.cross0, spec.cross1)];
  });
}

// A Bezier handle from a Catmull-Rom tangent, shortened where points are close
// so the curve does not overshoot into a knot.
function handle(from: Point, towards: Point, previous: Point, reach: number): Point {
  const dx = (towards[0] - previous[0]) / 6;
  const dy = (towards[1] - previous[1]) / 6;
  const size = Math.sqrt(dx * dx + dy * dy);
  const scale = size > reach ? reach / size : 1;
  return [from[0] + dx * scale, from[1] + dy * scale];
}

// Only arithmetic, square roots and integer maths are used, so the server and
// the browser produce identical numbers and the SVG never mismatches on hydration.
export function buildRoute({
  seed,
  count,
  layout,
  amplitude = 1,
  shift = 0,
  hairpins = true,
}: RouteOptions): Route {
  const spec = LAYOUTS[layout];
  const viewBox = { width: spec.width, height: spec.height };
  if (count < 1) {
    return { viewBox, d: "", nodes: [], pointAt: () => [0, 0], fractionAt: () => 0 };
  }

  const random = createRandom(`${seed}:${layout}`);
  const center = (spec.cross0 + spec.cross1) / 2;
  const toPoint = ([main, cross]: Point): Point => {
    const moved = center + shift + (cross - center) * amplitude;
    return [moved, main];
  };
  // Handles are held inside the same box as the points, which keeps the whole
  // curve inside it and so clear of the text.
  const [min, max] = [
    toPoint([spec.main0, spec.cross0]),
    toPoint([spec.main1, spec.cross1]),
  ];
  const keepInside = ([x, y]: Point): Point => [
    clamp(x, min[0], max[0]),
    clamp(y, min[1], max[1]),
  ];

  const placed = placeNodes(count, spec, random);
  const through: Point[] = [placed[0]];
  const nodeIndexes = [0];
  for (let i = 0; i < count - 1; i++) {
    through.push(...wander(placed[i], placed[i + 1], spec, random, hairpins));
    nodeIndexes.push(through.push(placed[i + 1]) - 1);
  }

  const path = through.map(toPoint);
  const nodes = nodeIndexes.map((i) => path[i]);
  const points: Point[] = [path[0]];
  const cumulative: number[] = [0];
  const samples = [0]; // Index into "points" where each path point lands
  let d = `M${fmt(path[0][0])} ${fmt(path[0][1])}`;

  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const dx0 = b[0] - a[0];
    const dy0 = b[1] - a[1];
    const reach = Math.sqrt(dx0 * dx0 + dy0 * dy0) * MAX_HANDLE;
    const c1 = keepInside(handle(a, b, path[i - 1] ?? a, reach));
    const c2 = keepInside(handle(b, a, path[i + 2] ?? b, reach));
    d += `C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(b[0])} ${fmt(b[1])}`;

    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const p = cubic(a, c1, c2, b, s / SAMPLES_PER_SEGMENT);
      const prev = points[points.length - 1];
      const dx = p[0] - prev[0];
      const dy = p[1] - prev[1];
      points.push(p);
      cumulative.push(cumulative[cumulative.length - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    samples.push(points.length - 1);
  }
  const nodeSamples = nodeIndexes.map((i) => samples[i]);

  const total = cumulative[cumulative.length - 1];

  // Arc-length position, so a marker driven by the same 0-1 value as the gold
  // line's pathLength stays on the tip of the line.
  const pointAt = (fraction: number): Point => {
    if (total === 0) return points[0];
    const target = Math.min(1, Math.max(0, fraction)) * total;
    let lo = 0;
    let hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    if (lo === 0) return points[0];
    const span = cumulative[lo] - cumulative[lo - 1];
    const local = span === 0 ? 0 : (target - cumulative[lo - 1]) / span;
    const p0 = points[lo - 1];
    const p1 = points[lo];
    return [p0[0] + (p1[0] - p0[0]) * local, p0[1] + (p1[1] - p0[1]) * local];
  };

  const nodeFractions = nodeSamples.map((sample) =>
    total === 0 ? 0 : cumulative[sample] / total,
  );
  const fractionAt = (position: number): number => {
    const clamped = Math.min(count - 1, Math.max(0, position));
    const i = Math.floor(clamped);
    const from = nodeFractions[i];
    const to = nodeFractions[Math.min(count - 1, i + 1)];
    return from + (to - from) * (clamped - i);
  };

  return { viewBox, d, nodes, pointAt, fractionAt };
}
