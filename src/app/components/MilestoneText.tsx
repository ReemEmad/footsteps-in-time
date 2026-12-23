"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@components/ui/button";
import { useJourneyStore } from "@store/useJourneyStore";
import { NavHint } from "./NavHint";
import type { Milestone } from "@models/journey";

type TextSide = "left" | "right";

// Portrait screens put the text under the route.
const PORTRAIT_POSITION = "inset-x-0 bottom-0 px-6 pb-28";

// Landscape screens put the text beside the route, in whichever half it is
// told to take. The route runs down the middle of the screen, so the text zone
// stops 26dvh short of the centre line. That figure is tied to the route's
// geometry (the 900x1600 viewBox, its cross range and its contour amplitude in
// routeGeometry.ts): if the route gets wider, widen the clearance with it.
const LANDSCAPE_POSITION =
  "landscape:inset-x-auto landscape:bottom-auto landscape:top-1/2 landscape:w-[calc(50%-26dvh)] landscape:-translate-y-1/2 landscape:px-4 landscape:pb-0";

const SIDE_CLASS: Record<TextSide, string> = {
  left: "landscape:left-0",
  right: "landscape:right-0",
};

// A soft dark glow behind the text, in place of a card: a light fade up from
// the bottom edge on phones, a radial pool beside the route on wider screens.
const SCRIM =
  "before:absolute before:-inset-x-6 before:-inset-y-10 before:-z-10 before:bg-[linear-gradient(to_top,rgba(0, 0, 0, 0.5),transparent)] landscape:before:bg-[radial-gradient(closest-side,rgba(0,0,0,0.55),transparent)]";

const TEXT_SHADOW =
  "[text-shadow:0_1px_2px_rgba(0,0,0,0.7),0_2px_24px_rgba(0,0,0,0.65)]";

interface MilestoneTextProps {
  milestone: Milestone;
  side: TextSide;
  // Where this milestone sits relative to the active step: negative is behind
  // us, 0 is the one on screen, positive is still ahead.
  position: number;
}

export function MilestoneText({
  milestone,
  side,
  position,
}: MilestoneTextProps) {
  const reduceMotion = useReducedMotion();
  const openEncounter = useJourneyStore((s) => s.openEncounter);
  const active = position === 0;
  const encounters = milestone.encounters ?? [];

  return (
    <motion.article
      className={[
        "pointer-events-auto absolute isolate text-center text-[#f3eee4]",
        PORTRAIT_POSITION,
        LANDSCAPE_POSITION,
        SIDE_CLASS[side],
        SCRIM,
        TEXT_SHADOW,
      ].join(" ")}
      inert={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: Math.sign(position) * 24 }}
      transition={{
        duration: reduceMotion ? 0 : active ? 0.45 : 0.25,
        delay: active && !reduceMotion ? 0.25 : 0,
      }}
    >
      <p className="font-sans text-sm text-amber-200/80">
        {milestone.locationName}
      </p>
      <h2 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.05] tracking-[-0.03em] landscape:text-[clamp(1.75rem,min(4vw,5dvh),3.25rem)]">
        {milestone.title}
      </h2>
      {milestone.brief && (
        <p className="mt-2 text-lg italic text-[#c9c0ad]">{milestone.brief}</p>
      )}
      <p className="mx-auto mt-5 max-w-[34rem] text-[1.05rem] leading-[1.7] text-[#f3eee4]/95 landscape:text-[clamp(0.9rem,2.2dvh,1.05rem)] landscape:leading-[1.6]">
        {milestone.narrative}
      </p>
      {milestone.quote && (
        <blockquote className="mx-auto mt-5 max-w-[34rem] text-sm italic text-[#c9c0ad]">
          {milestone.quote.arabic && <p dir="rtl">{milestone.quote.arabic}</p>}
          <p>{milestone.quote.translation}</p>
          <cite className="mt-1 block text-xs not-italic text-[#c9c0ad]/70">
            {milestone.quote.source}
          </cite>
        </blockquote>
      )}
      <NavHint className="mt-6" />
      {encounters.length > 0 && (
        <div className="mt-6">
          <p className="font-sans text-xs text-[#c9c0ad]">Along the way</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {encounters.map((encounter) => (
              <Button
                key={encounter.id}
                size="sm"
                onClick={() => openEncounter(encounter)}
                className="h-auto rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1.5 text-amber-100 hover:bg-amber-300/20 hover:text-amber-50"
              >
                <Sparkles />
                {encounter.title}
              </Button>
            ))}
          </div>
        </div>
      )}
    </motion.article>
  );
}
