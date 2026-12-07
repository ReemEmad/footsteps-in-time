"use client";

import { create } from "zustand";
import type { SideEncounter } from "../types/journey";

interface JourneyState {
  // 0 is the opening scene; 1...n are the milestones.
  step: number;

  activeEncounter: SideEncounter | null;
  isEncounterOpen: boolean;

  setStep: (step: number) => void;
  openEncounter: (encounter: SideEncounter) => void;
  closeEncounter: () => void;
}

export const useJourneyStore = create<JourneyState>((set) => ({
  step: 0,
  activeEncounter: null,
  isEncounterOpen: false,

  setStep: (step) => set({ step }),

  openEncounter: (encounter) =>
    set({ activeEncounter: encounter, isEncounterOpen: true }),

  closeEncounter: () => set({ activeEncounter: null, isEncounterOpen: false }),
}));
