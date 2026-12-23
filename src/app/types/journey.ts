export interface SideEncounter {
  id: string;
  title: string;
  subtitle?: string;
  brief: string;
  narrative: string;
  historicalFigure?: string;
  tag?: "miracle" | "encounter" | "reflection" | "oasis";
}

export interface Milestone {
  id: string;
  title: string;
  brief?: string; // Short tagline shown under the title
  locationName: string;
  backgroundImage: string;
  narrative: string;
  quote?: {
    arabic?: string;
    translation: string;
    source: string;
  };
  encounters?: SideEncounter[]; // Discoverable points near this waypoint
}

export interface Journey {
  id: string;
  title: string;
  summary?: string; // One line shown on the opening screen
  routeSeed?: number; // Change to re-roll the shape of this journey's route
  milestones: Milestone[];
}
