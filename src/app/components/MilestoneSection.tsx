"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";
import type { Milestone } from "@models/journey";

interface MilestoneSectionProps {
  milestone: Milestone;
  index: number;
}

export function MilestoneSection({ milestone, index }: MilestoneSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.5 });
  const setActiveMilestone = useJourneyStore((s) => s.setActiveMilestone);
  const setActiveMilestoneIndex = useJourneyStore((s) => s.setActiveMilestoneIndex);

  useEffect(() => {
    if (isInView) {
      setActiveMilestone(milestone);
      setActiveMilestoneIndex(index);
    }
  }, [isInView, milestone, index, setActiveMilestone, setActiveMilestoneIndex]);

  return (
    <div
      id={`milestone-${index}`}
      ref={ref}
      className="relative z-10 flex min-h-screen items-center px-6 md:px-16"
    >
      <div className="max-w-md rounded-2xl bg-slate-950/80 p-6 text-slate-50 shadow-xl backdrop-blur md:p-8">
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
      </div>
    </div>
  );
}
