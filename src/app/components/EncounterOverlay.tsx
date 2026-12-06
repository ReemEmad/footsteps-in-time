"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";

export function EncounterOverlay() {
  const isEncounterOpen = useJourneyStore((s) => s.isEncounterOpen);
  const activeEncounter = useJourneyStore((s) => s.activeEncounter);
  const closeEncounter = useJourneyStore((s) => s.closeEncounter);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isEncounterOpen) return;

    // The dialog's only focusable element is Close, so trapping Tab means
    // keeping focus on it.
    const trigger = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEncounter();
      if (e.key === "Tab") {
        e.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [isEncounterOpen, closeEncounter]);

  return (
    <AnimatePresence>
      {isEncounterOpen && activeEncounter && (
        <motion.div
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeEncounter}
          role="dialog"
          aria-modal="true"
          aria-label={activeEncounter.title}
        >
          <motion.div
            className="max-w-lg rounded-2xl bg-slate-900 p-6 text-slate-50 shadow-2xl"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {activeEncounter.tag && (
              <p className="text-xs uppercase tracking-wide text-amber-300">
                {activeEncounter.tag}
              </p>
            )}
            <h3 className="mt-1 text-xl font-semibold">{activeEncounter.title}</h3>
            {activeEncounter.subtitle && (
              <p className="text-sm text-slate-400">{activeEncounter.subtitle}</p>
            )}
            {activeEncounter.historicalFigure && (
              <p className="mt-2 text-sm text-amber-200">{activeEncounter.historicalFigure}</p>
            )}
            <p className="mt-4 text-slate-200">{activeEncounter.narrative}</p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeEncounter}
              className="mt-6 rounded-full bg-amber-300 px-4 py-2 text-sm font-medium text-slate-900"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
