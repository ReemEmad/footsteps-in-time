"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Button } from "@components/ui/button";
import { useJourneyStore } from "@store/useJourneyStore";

export function OpeningScene() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { amount: 0.5 });
  const goToMilestone = useJourneyStore((s) => s.goToMilestone);
  const setActiveMilestoneIndex = useJourneyStore((s) => s.setActiveMilestoneIndex);

  useEffect(() => {
    if (isInView) setActiveMilestoneIndex(0);
  }, [isInView, setActiveMilestoneIndex]);

  return (
    <section ref={ref} className="opening-scene">
      <p className="opening-kicker">
        <span>✦</span> AN INTERACTIVE CHRONICLE · 570—630 CE
      </p>
      <h1>
        Where history
        <br />
        <em>comes alive.</em>
      </h1>
      <p className="opening-copy">
        Follow the moments, places, and people that shaped the earliest chapters
        of Islam.
      </p>
      <Button className="scroll-cue" onClick={() => goToMilestone(0)}>
        <span>BEGIN THE JOURNEY</span>
        <ArrowDown />
      </Button>
    </section>
  );
}
