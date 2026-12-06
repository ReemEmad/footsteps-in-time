"use client";

import { useRef } from "react";
import { useScroll } from "framer-motion";
import type { Milestone } from "@models/journey";
import { JourneyBackdrop } from "./JourneyBackdrop";
import { OpeningScene } from "./OpeningScene";
import { MilestoneSection } from "./MilestoneSection";
import { JourneyMiniMap } from "./JourneyMiniMap";
import { TimelineScrubber } from "./TimelineScrubber";
import { EncounterOverlay } from "./EncounterOverlay";

interface JourneyScrollScopeProps {
  milestones: Milestone[];
}

export function JourneyScrollScope({ milestones }: JourneyScrollScopeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const milestonesRef = useRef<HTMLDivElement>(null);

  // The hero sits before the milestone container, so it needs its own range —
  // the milestone progress only starts once the hero has scrolled away.
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const { scrollYProgress } = useScroll({
    target: milestonesRef,
    offset: ["start start", "end end"],
  });

  return (
    <>
      <JourneyBackdrop
        heroProgress={heroProgress}
        scrollYProgress={scrollYProgress}
        milestones={milestones}
      />
      <main className="narrative-flow">
        <div ref={heroRef}>
          <OpeningScene />
        </div>
        <div ref={milestonesRef}>
          {milestones.map((milestone, i) => (
            <MilestoneSection
              key={milestone.id}
              milestone={milestone}
              index={i}
            />
          ))}
        </div>
      </main>
      <JourneyMiniMap milestones={milestones} />
      <TimelineScrubber
        scrollYProgress={scrollYProgress}
        milestones={milestones}
      />
      <EncounterOverlay />
    </>
  );
}
