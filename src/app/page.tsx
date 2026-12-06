"use client";

import { JourneyInit } from "./components/JourneyInit";
import { JourneyScrollScope } from "./components/JourneyScrollScope";
import { Button } from "@components/ui/button";
import { ArrowDown } from "lucide-react";
import { useJourneyStore } from "@store/useJourneyStore";

export default function Page() {
  const goToMilestone = useJourneyStore((s) => s.goToMilestone);

  return (
    <>
      <main className="narrative-flow">
        <section className="opening-scene">
          <p className="opening-kicker">
            <span>✦</span> AN INTERACTIVE CHRONICLE · 570—630 CE
          </p>
          <h1>
            Where history
            <br />
            <em>comes alive.</em>
          </h1>
          <p className="opening-copy">
            Follow the moments, places, and people that shaped the earliest
            chapters of Islam.
          </p>
          <Button
            variant="ghost"
            className="scroll-cue"
            onClick={() => goToMilestone(0)}
            aria-label="Begin the journey"
          >
            <span>BEGIN THE JOURNEY</span>
            <ArrowDown size={18} />
          </Button>
        </section>
      </main>
      <JourneyInit />
      <JourneyScrollScope />
    </>
  );
}
