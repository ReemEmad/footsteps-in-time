"use client";

import { useEffect } from "react";
import { useJourneyStore } from "@store/useJourneyStore";
import milestones from "@data/milestones.json";
import type { Milestone } from "@models/journey";

export function JourneyInit() {
  const setMilestones = useJourneyStore((s) => s.setMilestones);

  useEffect(() => {
    setMilestones(milestones as Milestone[]);
  }, [setMilestones]);

  return null;
}
