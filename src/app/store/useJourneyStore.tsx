"use client";

import { create } from "zustand";
import { Milestone, SideEncounter } from "../types/journey";

interface JourneyState {
  // Data
  milestones: Milestone[];

  // Navigation & Spatial Focus
  activeMilestoneId: string;
  activeMilestoneIndex: number;
  activeCoordinates: [number, number];
  activeZoom: number;

  // Encounter Overlay State
  activeEncounter: SideEncounter | null;
  isEncounterOpen: boolean;

  // Actions
  setMilestones: (data: Milestone[]) => void;
  setActiveMilestone: (milestone: Milestone) => void;
  setActiveMilestoneIndex: (index: number) => void;
  goToMilestone: (index: number) => void;
  openEncounter: (encounter: SideEncounter) => void;
  closeEncounter: () => void;
}

export const useJourneyStore = create<JourneyState>((set, get) => ({
  milestones: [],
  activeMilestoneId: "",
  activeMilestoneIndex: 0,
  activeCoordinates: [21.3789, 39.8579], // Cave of Thawr default
  activeZoom: 12,
  activeEncounter: null,
  isEncounterOpen: false,

  setMilestones: (data) => set({ milestones: data }),

  setActiveMilestone: (milestone) =>
    set({
      activeMilestoneId: milestone.id,
      activeCoordinates: milestone.coordinates,
      activeZoom: milestone.zoom,
    }),

  setActiveMilestoneIndex: (index) => set({ activeMilestoneIndex: index }),

  goToMilestone: (index) => {
    const { milestones } = get();
    if (milestones.length === 0) return;
    if (!Number.isInteger(index)) {
      throw new RangeError("Milestone index must be an integer.");
    }

    const bounded = Math.max(0, Math.min(milestones.length - 1, index));
    const milestone = milestones[bounded];

    set({
      activeMilestoneId: milestone.id,
      activeMilestoneIndex: bounded,
      activeCoordinates: milestone.coordinates,
      activeZoom: milestone.zoom,
    });

    document.getElementById(`milestone-${bounded}`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  },

  openEncounter: (encounter) =>
    set({
      activeEncounter: encounter,
      isEncounterOpen: true,
    }),

  closeEncounter: () =>
    set({
      activeEncounter: null,
      isEncounterOpen: false,
    }),
}));
