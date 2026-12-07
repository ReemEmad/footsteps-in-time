import { JourneyStage } from "./components/JourneyStage";
import milestones from "@data/milestones.json";
import type { Milestone } from "@models/journey";

export default function Page() {
  return <JourneyStage milestones={milestones as Milestone[]} />;
}
