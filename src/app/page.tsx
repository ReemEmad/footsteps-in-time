import { JourneyStage } from "./components/JourneyStage";
import hijrah from "@data/hijrah.json";
import type { Journey } from "@models/journey";

export default function Page() {
  return <JourneyStage journey={hijrah as Journey} />;
}
