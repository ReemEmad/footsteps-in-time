"use client";

import { MotionValue, motion } from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";
import type { Milestone } from "@models/journey";

interface TimelineScrubberProps {
  scrollYProgress: MotionValue<number>;
  milestones: Milestone[];
}

export function TimelineScrubber({ scrollYProgress, milestones }: TimelineScrubberProps) {
  const activeMilestoneIndex = useJourneyStore((s) => s.activeMilestoneIndex);

  if (milestones.length === 0) return null;

  return (
    <div className="fixed right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-3">
      <div className="relative h-40 w-1 rounded-full bg-white/20">
        <motion.div
          className="absolute left-0 top-0 w-1 rounded-full bg-amber-300"
          style={{ height: "100%", scaleY: scrollYProgress, transformOrigin: "top" }}
        />
      </div>
      <div className="flex flex-col gap-2">
        {milestones.map((milestone, i) => (
          <span
            key={milestone.id}
            aria-label={milestone.title}
            className={`h-2 w-2 rounded-full ${
              i === activeMilestoneIndex ? "bg-amber-300" : "bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
