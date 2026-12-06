"use client";

import { create } from "zustand";
import type { SideEncounter } from "../types/journey";

interface JourneyState {
  activeMilestoneIndex: number;

  activeEncounter: SideEncounter | null;
  isEncounterOpen: boolean;

  setActiveMilestoneIndex: (index: number) => void;
  goToMilestone: (index: number) => void;
  openEncounter: (encounter: SideEncounter) => void;
  closeEncounter: () => void;
}

export const useJourneyStore = create<JourneyState>((set) => ({
  activeMilestoneIndex: 0,
  activeEncounter: null,
  isEncounterOpen: false,

  setActiveMilestoneIndex: (index) => set({ activeMilestoneIndex: index }),

  goToMilestone: (index) => {
    const section = document.getElementById(`milestone-${index}`);
    if (!section) return;

    set({ activeMilestoneIndex: index });
    section.scrollIntoView({ behavior: "smooth", block: "center" });
  },

  openEncounter: (encounter) =>
    set({ activeEncounter: encounter, isEncounterOpen: true }),

  closeEncounter: () => set({ activeEncounter: null, isEncounterOpen: false }),
}));
