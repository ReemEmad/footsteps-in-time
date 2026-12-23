"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@components/ui/button";
import { useJourneyStore } from "@store/useJourneyStore";
import type { Milestone } from "@models/journey";

interface MilestoneCardProps {
  milestone: Milestone;
  // Where this card sits relative to the active step: negative is behind us,
  // 0 is the one on screen, positive is still ahead.
  position: number;
}

export function MilestoneCard({ milestone, position }: MilestoneCardProps) {
  const reduceMotion = useReducedMotion();
  const openEncounter = useJourneyStore((s) => s.openEncounter);
  const active = position === 0;
  const encounters = milestone.encounters ?? [];

  return (
    <motion.article
      className="pointer-events-auto col-start-1 row-start-1 max-w-md justify-self-start rounded-2xl bg-slate-950/80 p-6 text-slate-50 shadow-xl backdrop-blur md:p-8"
      inert={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, x: Math.sign(position) * 32 }}
      transition={{
        duration: reduceMotion ? 0 : active ? 0.45 : 0.25,
        delay: active && !reduceMotion ? 0.25 : 0,
      }}
    >
      <p className="text-sm uppercase tracking-wide text-amber-300">
        {milestone.locationName}
      </p>
      <h2 className="mt-1 text-2xl font-semibold">{milestone.title}</h2>
      <p className="mt-4 text-slate-200">{milestone.narrative}</p>
      {milestone.quote && (
        <blockquote className="mt-4 border-l-2 border-amber-300 pl-4 text-sm italic text-slate-300">
          {milestone.quote.arabic && <p dir="rtl">{milestone.quote.arabic}</p>}
          <p>{milestone.quote.translation}</p>
          <cite className="mt-1 block text-xs not-italic text-slate-400">
            {milestone.quote.source}
          </cite>
        </blockquote>
      )}
      {encounters.length > 0 && (
        <div className="mt-6">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
            Along the way
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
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
