"use client";

import {
  MotionValue,
  motion,
  useMotionTemplate,
  useTransform,
} from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";
import { MAP_VIEWBOX_STRING } from "@data/mapConfig";
import type { Milestone, SideEncounter } from "@models/journey";

interface JourneyMapProps {
  scrollYProgress: MotionValue<number>;
  milestones: Milestone[];
}

function breakpointsFor(milestones: Milestone[]) {
  const last = Math.max(milestones.length - 1, 1);
  return milestones.map((_, i) => i / last);
}

// useTransform requires at least two points; fall back to a static no-op
// range before milestones have loaded into the store (e.g. during SSR).
const EMPTY_INPUT_RANGE = [0, 1];
const EMPTY_OUTPUT_RANGE = [0, 0];

export function JourneyMap({ scrollYProgress, milestones }: JourneyMapProps) {
  const hasMilestones = milestones.length > 0;
  const inputRange = hasMilestones
    ? breakpointsFor(milestones)
    : EMPTY_INPUT_RANGE;

  const camX = useTransform(
    scrollYProgress,
    inputRange,
    hasMilestones
      ? milestones.map((m) => -(m.svgCameraTarget ?? m.svgPosition)[0])
      : EMPTY_OUTPUT_RANGE,
  );
  const camY = useTransform(
    scrollYProgress,
    inputRange,
    hasMilestones
      ? milestones.map((m) => -(m.svgCameraTarget ?? m.svgPosition)[1])
      : EMPTY_OUTPUT_RANGE,
  );
  const camScale = useTransform(
    scrollYProgress,
    inputRange,
    hasMilestones ? milestones.map((m) => m.zoom) : EMPTY_OUTPUT_RANGE,
  );
  const transform = useMotionTemplate`translate(${camX}px, ${camY}px) scale(${camScale})`;

  if (!hasMilestones) return null;

  return (
    <div className="fixed inset-0 z-0 h-screen w-full overflow-hidden bg-slate-950">
      <svg
        viewBox={MAP_VIEWBOX_STRING}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <image
          href="/images/arabia-gold.jpg"
          x="0"
          y="0"
          width="1000"
          height="1400"
          preserveAspectRatio="xMidYMid meet"
        />
        <rect x="0" y="0" width="1000" height="1400" fill="#000" opacity={0.4} />
        <motion.g style={{ transform, transformOrigin: "500px 700px" }}>
          <path
            d={milestones.map((m) => m.svgPosition.join(",")).join(" L ")}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={4}
            strokeDasharray="2 10"
          />
          {milestones.map((milestone, i) => (
            <MilestoneMarker
              key={milestone.id}
              milestone={milestone}
              inputValue={inputRange[i]}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </motion.g>
      </svg>
    </div>
  );
}

function MilestoneMarker({
  milestone,
  inputValue,
  scrollYProgress,
}: {
  milestone: Milestone;
  inputValue: number;
  scrollYProgress: MotionValue<number>;
}) {
  return (
    <g>
      <circle
        cx={milestone.svgPosition[0]}
        cy={milestone.svgPosition[1]}
        r={10}
        fill="#fbbf24"
      />
      {milestone.encounters?.map((encounter) => (
        <EncounterMarker
          key={encounter.id}
          encounter={encounter}
          milestoneInputValue={inputValue}
          scrollYProgress={scrollYProgress}
        />
      ))}
    </g>
  );
}

function EncounterMarker({
  encounter,
  milestoneInputValue,
  scrollYProgress,
}: {
  encounter: SideEncounter;
  milestoneInputValue: number;
  scrollYProgress: MotionValue<number>;
}) {
  const openEncounter = useJourneyStore((s) => s.openEncounter);

  const band = 0.18;
  const opacity = useTransform(
    scrollYProgress,
    [
      Math.max(milestoneInputValue - band, 0),
      milestoneInputValue,
      Math.min(milestoneInputValue + band, 1),
    ],
    [0.25, 1, 0.25],
  );

  return (
    <motion.circle
      cx={encounter.svgPosition[0]}
      cy={encounter.svgPosition[1]}
      r={7}
      fill="#f8fafc"
      stroke="#fbbf24"
      strokeWidth={2}
      style={{ opacity, cursor: "pointer" }}
      tabIndex={0}
      role="button"
      aria-label={encounter.title}
      onClick={() => openEncounter(encounter)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEncounter(encounter);
        }
      }}
    />
  );
}
