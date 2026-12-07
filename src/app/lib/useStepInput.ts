"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import type { PanInfo } from "framer-motion";
import { useJourneyStore } from "@store/useJourneyStore";

export const STEP_DURATION = 0.9;

const WHEEL_THRESHOLD = 8;
const WHEEL_QUIET_GAP_MS = 140;
const PAN_DISTANCE = 60;
const PAN_VELOCITY = 500;

const clamp = (value: number, last: number) => Math.max(0, Math.min(last, value));

export function useStepInput(lastStep: number) {
  const step = useJourneyStore((s) => s.step);
  const setStep = useJourneyStore((s) => s.setStep);
  const isEncounterOpen = useJourneyStore((s) => s.isEncounterOpen);
  const reduceMotion = useReducedMotion();
  const wheelLockedUntil = useRef(0);

  useEffect(() => {
    if (isEncounterOpen) return;

    const lockMs = (reduceMotion ? 0.2 : STEP_DURATION) * 1000 + 150;

    // One wheel or trackpad gesture is one step. While the transition runs, and
    // until the stream of events goes quiet, further events are momentum.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const now = performance.now();
      if (now < wheelLockedUntil.current) {
        wheelLockedUntil.current = Math.max(wheelLockedUntil.current, now + WHEEL_QUIET_GAP_MS);
        return;
      }
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < WHEEL_THRESHOLD) return;
      const next = clamp(step + Math.sign(delta), lastStep);
      if (next === step) return;
      wheelLockedUntil.current = now + lockMs;
      setStep(next);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;

      let next: number | null = null;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          next = step + 1;
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
          next = step - 1;
          break;
        case " ":
          // Space belongs to a focused button or waypoint, not to stepping.
          if (target?.closest("button, [role='button'], a")) return;
          next = step + 1;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = lastStep;
          break;
      }
      if (next === null) return;
      e.preventDefault();
      setStep(clamp(next, lastStep));
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [step, lastStep, setStep, isEncounterOpen, reduceMotion]);

  const goTo = (target: number) => setStep(clamp(target, lastStep));
  const stepBy = (delta: number) => setStep(clamp(step + delta, lastStep));

  // Swipe left or up for the next step, right or down for the previous one.
  const onPanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isEncounterOpen) return;
    const horizontal = Math.abs(info.offset.x) >= Math.abs(info.offset.y);
    const distance = horizontal ? info.offset.x : info.offset.y;
    const velocity = horizontal ? info.velocity.x : info.velocity.y;
    if (Math.abs(distance) < PAN_DISTANCE && Math.abs(velocity) < PAN_VELOCITY) return;
    stepBy(distance < 0 ? 1 : -1);
  };

  return { step, goTo, stepBy, onPanEnd };
}
