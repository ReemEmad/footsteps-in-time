import { JourneyStage } from "./components/JourneyStage";
import abraham from "@data/Abraham.json";
import type { Journey } from "@models/journey";

export default function Page() {
  return <JourneyStage journey={abraham as Journey} />;
}
