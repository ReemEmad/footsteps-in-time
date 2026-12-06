import { JourneyScrollScope } from "./components/JourneyScrollScope";
import milestones from "@data/milestones.json";
import type { Milestone } from "@models/journey";

export default function Page() {
  return <JourneyScrollScope milestones={milestones as Milestone[]} />;
}
