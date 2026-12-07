export type RouteLayout = "wide" | "tall";
type Point = [number, number];

export interface Route {
  viewBox: { width: number; height: number };
  d: string;
  nodes: Point[];
  pointAt: (fraction: number) => Point;
}

interface RouteOptions {
  count: number;
  layout: RouteLayout;
  amplitude?: number;
  shift?: number;
  flip?: boolean;
}

interface LayoutSpec {
  width: number;
  height: number;
  main0: number;
  main1: number;
  cross0: number;
  cross1: number;
  horizontal: boolean;
}

// The route sits in the top ~55% of the canvas so the card below never covers a waypoint.
const LAYOUTS: Record<RouteLayout, LayoutSpec> = {
  wide: { width: 1600, height: 900, main0: 140, main1: 1460, cross0: 170, cross1: 460, horizontal: true },
  tall: { width: 900, height: 1600, main0: 150, main1: 880, cross0: 170, cross1: 730, horizontal: false },
};

const SAMPLES_PER_SEGMENT = 48;
const HANDLE = 0.5;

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

// Only +, -, * and / are used, so the server and the browser produce identical
// numbers and the SVG never mismatches on hydration.
export function buildRoute({
  count,
  layout,
  amplitude = 1,
  shift = 0,
  flip = false,
}: RouteOptions): Route {
  const spec = LAYOUTS[layout];
  const viewBox = { width: spec.width, height: spec.height };
  if (count < 1) return { viewBox, d: "", nodes: [], pointAt: () => [0, 0] };

  const center = (spec.cross0 + spec.cross1) / 2 + shift;
  const half = ((spec.cross1 - spec.cross0) / 2) * amplitude;
  const toPoint = (main: number, cross: number): Point =>
    spec.horizontal ? [main, cross] : [cross, main];

  const nodes: Point[] = Array.from({ length: count }, (_, i) => {
    const main =
      count === 1
        ? (spec.main0 + spec.main1) / 2
        : spec.main0 + ((spec.main1 - spec.main0) * i) / (count - 1);
    const sign = (i % 2 === 0) !== flip ? 1 : -1;
    return toPoint(main, center + sign * half);
  });

  const mainAxis = spec.horizontal ? 0 : 1;
  const points: Point[] = [nodes[0]];
  const cumulative: number[] = [0];
  let d = `M${fmt(nodes[0][0])} ${fmt(nodes[0][1])}`;

  for (let i = 0; i < count - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const handle = (b[mainAxis] - a[mainAxis]) * HANDLE;
    const c1: Point = spec.horizontal ? [a[0] + handle, a[1]] : [a[0], a[1] + handle];
    const c2: Point = spec.horizontal ? [b[0] - handle, b[1]] : [b[0], b[1] - handle];
    d += `C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(b[0])} ${fmt(b[1])}`;

    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const p = cubic(a, c1, c2, b, s / SAMPLES_PER_SEGMENT);
      const prev = points[points.length - 1];
      const dx = p[0] - prev[0];
      const dy = p[1] - prev[1];
      points.push(p);
      cumulative.push(cumulative[cumulative.length - 1] + Math.sqrt(dx * dx + dy * dy));
    }
  }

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

  return { viewBox, d, nodes, pointAt };
}
