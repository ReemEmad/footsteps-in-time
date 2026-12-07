"use client";

import { useEffect } from "react";
import {
  MotionValue,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { STEP_DURATION } from "@lib/useStepInput";
import { buildRoute, type RouteLayout } from "@lib/routeGeometry";
import type { Milestone } from "@models/journey";

const GOLD = "#e6bd68";
const GLOW = "#f3d58a";
const RIBBON = "#2b241c";
const PARCHMENT = "#e8e0d1";

// Phones render the same route at a smaller scale, so marks are drawn larger.
const SIZES = {
  wide: {
    ribbon: 30,
    travelled: 7,
    dashed: 2.5,
    dash: "8 44",
    contour: 2,
    diamond: 11,
    ring: 24,
    dot: 9,
    hit: 36,
  },
  tall: {
    ribbon: 50,
    travelled: 12,
    dashed: 4.5,
    dash: "14 70",
    contour: 3.5,
    diamond: 20,
    ring: 43,
    dot: 16,
    hit: 54,
  },
} as const;

interface JourneyRouteProps {
  step: number;
  milestones: Milestone[];
  onSelect: (step: number) => void;
}

export function JourneyRoute({
  step,
  milestones,
  onSelect,
}: JourneyRouteProps) {
  const reduceMotion = useReducedMotion();
  const count = milestones.length;
  const target = count > 1 ? Math.max(0, step - 1) / (count - 1) : 0;
  const progress = useMotionValue(target);

  useEffect(() => {
    const controls = animate(progress, target, {
      duration: reduceMotion ? 0 : STEP_DURATION,
      ease: [0.65, 0, 0.35, 1],
    });
    return () => controls.stop();
  }, [progress, target, reduceMotion]);

  if (count === 0) return null;

  return (
    <motion.div
      className="absolute inset-0 z-10 pointer-events-none"
      inert={step === 0}
      initial={false}
      animate={{ opacity: step > 0 ? 1 : 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.8 }}
    >
      <RouteLayer
        layout="wide"
        className="portrait:hidden"
        step={step}
        milestones={milestones}
        progress={progress}
        onSelect={onSelect}
      />
      <RouteLayer
        layout="tall"
        className="hidden portrait:block"
        step={step}
        milestones={milestones}
        progress={progress}
        onSelect={onSelect}
      />
    </motion.div>
  );
}

function RouteLayer({
  layout,
  className,
  step,
  milestones,
  progress,
  onSelect,
}: {
  layout: RouteLayout;
  className: string;
  step: number;
  milestones: Milestone[];
  progress: MotionValue<number>;
  onSelect: (step: number) => void;
}) {
  const reduceMotion = useReducedMotion();
  const count = milestones.length;
  const size = SIZES[layout];
  const route = buildRoute({ count, layout });
  const contours = [
    buildRoute({ count, layout, amplitude: 0.7, shift: 70 }),
    buildRoute({ count, layout, amplitude: 1.25, shift: -60, flip: true }),
  ];

  const markerX = useTransform(progress, (f) => route.pointAt(f)[0]);
  const markerY = useTransform(progress, (f) => route.pointAt(f)[1]);

  return (
    <svg
      viewBox={`0 0 ${route.viewBox.width} ${route.viewBox.height}`}
      preserveAspectRatio="xMidYMin meet"
      className={`absolute inset-0 h-full w-full ${className}`}
      aria-label="Route of the journey"
    >
      {contours.map((contour, i) => (
        <path
          key={i}
          d={contour.d}
          fill="none"
          stroke={PARCHMENT}
          strokeOpacity={0.28}
          strokeWidth={size.contour}
          strokeLinecap="round"
        />
      ))}

      <motion.path
        d={route.d}
        fill="none"
        stroke={RIBBON}
        strokeOpacity={0.72}
        strokeWidth={size.ribbon}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: step > 0 ? 1 : 0 }}
        transition={{
          duration: reduceMotion ? 0 : 1.6,
          delay: reduceMotion ? 0 : 0.2,
          ease: "easeInOut",
        }}
      />
      <path
        d={route.d}
        fill="none"
        stroke={GOLD}
        strokeOpacity={0.45}
        strokeWidth={size.dashed}
        strokeDasharray={size.dash}
        strokeLinecap="round"
      />
      <motion.path
        d={route.d}
        fill="none"
        stroke={GOLD}
        strokeWidth={size.travelled}
        strokeLinecap="round"
        style={{
          pathLength: progress,
          filter: `drop-shadow(0 0 8px ${GLOW}b3)`,
        }}
      />

      {route.nodes.map(([x, y], i) => (
        <Waypoint
          key={milestones[i].id}
          x={x}
          y={y}
          fraction={count > 1 ? i / (count - 1) : 0}
          progress={progress}
          label={`Milestone ${i + 1}: ${milestones[i].title}`}
          size={size}
          onSelect={() => onSelect(i + 1)}
        />
      ))}

      <motion.circle
        cx={markerX}
        cy={markerY}
        r={size.ring}
        fill="none"
        stroke={GOLD}
        strokeWidth={size.dashed}
      />
      <motion.circle cx={markerX} cy={markerY} r={size.dot} fill={PARCHMENT} />
    </svg>
  );
}

function Waypoint({
  x,
  y,
  fraction,
  progress,
  label,
  size,
  onSelect,
}: {
  x: number;
  y: number;
  fraction: number;
  progress: MotionValue<number>;
  label: string;
  size: (typeof SIZES)[RouteLayout];
  onSelect: () => void;
}) {
  // Each diamond lights as the gold line reaches it, not the moment the step changes.
  const lit = useTransform(progress, [fraction - 0.04, fraction], [0, 1]);
  const d = size.diamond;

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      style={{ pointerEvents: "all", cursor: "pointer" }}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <circle cx={x} cy={y} r={size.hit} fill="transparent" />
      <g transform={`translate(${x} ${y}) rotate(45)`}>
        <rect
          x={-d}
          y={-d}
          width={d * 2}
          height={d * 2}
          fill={RIBBON}
          stroke={GOLD}
          strokeOpacity={0.6}
          strokeWidth={size.dashed * 0.6}
        />
        <motion.rect
          x={-d}
          y={-d}
          width={d * 2}
          height={d * 2}
          fill={GOLD}
          style={{ opacity: lit }}
        />
      </g>
    </g>
  );
}
