"use client";

import { useRef } from "react";
import { useScroll } from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";
import { JourneyMap } from "./JourneyMap";
import { MilestoneSection } from "./MilestoneSection";
import { TimelineScrubber } from "./TimelineScrubber";
import { EncounterOverlay } from "./EncounterOverlay";

export function JourneyScrollScope() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const milestones = useJourneyStore((s) => s.milestones);

  return (
    <div ref={containerRef} className="relative">
      <JourneyMap scrollYProgress={scrollYProgress} milestones={milestones} />
      <div className="relative z-10">
        {milestones.map((milestone, i) => (
          <MilestoneSection key={milestone.id} milestone={milestone} index={i} />
        ))}
      </div>
      <TimelineScrubber scrollYProgress={scrollYProgress} milestones={milestones} />
      <EncounterOverlay />
    </div>
  );
}
