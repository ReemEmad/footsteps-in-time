"use client";

import { useJourneyStore } from "@store/useJourneyStore";
import type { Milestone } from "@models/journey";

interface JourneyMiniMapProps {
  milestones: Milestone[];
}

const AMBER = "#e6bd68";
const PANEL_WIDTH_REM = 7;
const PANEL_HEIGHT_REM = 9.8;
const PANEL_ASPECT = PANEL_WIDTH_REM / PANEL_HEIGHT_REM;

// Fit the box to the route's own bounds so the map fills the panel however far
// apart the milestones are authored, rather than sitting in a corner of a fixed
// canvas. Padding the short axis to the panel ratio avoids letterboxing.
function routeViewBox(points: [number, number][]) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  let minX = Math.min(...xs);
  let minY = Math.min(...ys);
  let width = Math.max(...xs) - minX;
  let height = Math.max(...ys) - minY;

  const pad = Math.max(width, height) * 0.18 || 100;
  minX -= pad;
  minY -= pad;
  width += pad * 2;
  height += pad * 2;

  if (width / height > PANEL_ASPECT) {
    const target = width / PANEL_ASPECT;
    minY -= (target - height) / 2;
    height = target;
  } else {
    const target = height * PANEL_ASPECT;
    minX -= (target - width) / 2;
    width = target;
  }

  return { viewBox: `${minX} ${minY} ${width} ${height}`, width };
}

export function JourneyMiniMap({ milestones }: JourneyMiniMapProps) {
  const activeMilestoneIndex = useJourneyStore((s) => s.activeMilestoneIndex);

  if (milestones.length === 0) return null;

  const encounters = milestones.flatMap((m) => m.encounters ?? []);
  const { viewBox, width } = routeViewBox([
    ...milestones.map((m) => m.svgPosition),
    ...encounters.map((e) => e.svgPosition),
  ]);

  // Sizes scale with the fitted box so they render consistently at panel size.
  const stroke = width * 0.012;
  const milestoneRadius = width * 0.035;
  const activeRadius = width * 0.05;
  const encounterRadius = width * 0.018;

  return (
    <div
      aria-hidden="true"
      style={{ width: `${PANEL_WIDTH_REM}rem`, height: `${PANEL_HEIGHT_REM}rem` }}
      className="fixed bottom-4 right-4 z-20 hidden overflow-hidden rounded-lg border border-amber-300/20 bg-slate-950/70 backdrop-blur md:block"
    >
      <svg viewBox={viewBox} className="h-full w-full">
        {milestones.slice(0, -1).map((milestone, i) => (
          <line
            key={`${milestone.id}-segment`}
            x1={milestone.svgPosition[0]}
            y1={milestone.svgPosition[1]}
            x2={milestones[i + 1].svgPosition[0]}
            y2={milestones[i + 1].svgPosition[1]}
            stroke={AMBER}
            strokeWidth={stroke}
            strokeDasharray={`${stroke} ${stroke * 3}`}
            strokeLinecap="round"
            opacity={i < activeMilestoneIndex ? 0.9 : 0.35}
          />
        ))}

        {encounters.map((encounter) => (
          <circle
            key={encounter.id}
            cx={encounter.svgPosition[0]}
            cy={encounter.svgPosition[1]}
            r={encounterRadius}
            fill="#f8fafc"
            opacity={0.5}
          />
        ))}

        {milestones.map((milestone, i) => {
          const isActive = i === activeMilestoneIndex;
          return (
            <circle
              key={milestone.id}
              cx={milestone.svgPosition[0]}
              cy={milestone.svgPosition[1]}
              r={isActive ? activeRadius : milestoneRadius}
              fill={isActive ? AMBER : "#0b1220"}
              stroke={AMBER}
              strokeWidth={stroke}
              opacity={isActive ? 1 : 0.6}
            />
          );
        })}
      </svg>
    </div>
  );
}
