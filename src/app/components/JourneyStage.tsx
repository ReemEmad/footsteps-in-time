"use client";

import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@components/ui/button";
import { useStepInput } from "@lib/useStepInput";
import type { Journey } from "@models/journey";
import { JourneyBackdrop } from "./JourneyBackdrop";
import { JourneyRoute } from "./JourneyRoute";
import { OpeningScene } from "./OpeningScene";
import { MilestoneText } from "./MilestoneText";
import { StoryNav } from "./StoryNav";
import { EncounterOverlay } from "./EncounterOverlay";

const controlButton =
  "h-10 w-10 rounded-full border border-amber-300/40 bg-slate-950/60 px-0 text-amber-100 hover:bg-amber-300/15";

export function JourneyStage({ journey }: { journey: Journey }) {
  const { milestones } = journey;
  const routeSeed = `${journey.id}:${journey.routeSeed ?? 0}`;
  const reduceMotion = useReducedMotion();
  const lastStep = milestones.length;
  const { step, goTo, stepBy, onPanEnd } = useStepInput(lastStep);

  const current = milestones[step - 1];
  const next = milestones[step];
  const started = step > 0;
  const fade = { duration: reduceMotion ? 0 : 0.5 };

  const announcement = current
    ? `Milestone ${step} of ${lastStep}: ${current.title}, ${current.locationName}`
    : "Opening. Scroll, swipe or use the up and down arrow keys to begin.";

  return (
    <MotionConfig reducedMotion="user">
      <motion.main
        className="fixed inset-0 h-dvh w-full touch-none overflow-hidden"
        onPanEnd={onPanEnd}
      >
        <JourneyBackdrop step={step} milestones={milestones} />
        <JourneyRoute
          seed={routeSeed}
          step={step}
          milestones={milestones}
          onSelect={goTo}
        />
        <OpeningScene
          summary={journey.summary}
          active={!started}
          onBegin={() => goTo(1)}
        />

        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-5 font-sans text-sm text-[#e8e0d1]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] md:px-16 md:pt-7">
          <StoryNav storyTitle={journey.title} />
          <motion.span
            initial={false}
            animate={{ opacity: started ? 1 : 0 }}
            transition={fade}
          >
            {step} of {lastStep}
          </motion.span>
        </header>

        <div className="pointer-events-none absolute inset-0 z-20">
          {milestones.map((milestone, i) => (
            <MilestoneText
              key={milestone.id}
              milestone={milestone}
              side={i % 2 === 0 ? "left" : "right"}
              position={i + 1 - step}
            />
          ))}
        </div>

        <motion.div
          className="absolute inset-x-6 bottom-5 z-20 flex items-center justify-end gap-4 font-sans text-sm text-[#e8e0d1]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] md:inset-x-16 md:bottom-12"
          inert={!started}
          initial={false}
          animate={{ opacity: started ? 1 : 0 }}
          transition={fade}
        >
          <span className="hidden truncate landscape:inline">
            {next ? `Next: ${next.title}` : "End of the route"}
          </span>
          <div className="flex shrink-0 gap-2">
            <Button
              className={controlButton}
              aria-label="Previous"
              disabled={step === 0}
              onClick={() => stepBy(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              className={controlButton}
              aria-label="Next"
              disabled={step === lastStep}
              onClick={() => stepBy(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </motion.div>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        <EncounterOverlay />
      </motion.main>
    </MotionConfig>
  );
}
