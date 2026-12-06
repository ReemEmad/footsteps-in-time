export interface SideEncounter {
  id: string;
  title: string;
  subtitle?: string;
  coordinates: [number, number]; // [latitude, longitude]
  svgPosition: [number, number]; // [x, y] on the 1000x1400 route authoring canvas
  brief: string;
  narrative: string;
  historicalFigure?: string;
  tag?: "miracle" | "encounter" | "reflection" | "oasis";
}

export interface Milestone {
  id: string;
  order: number;
  title: string;
  locationName: string;
  coordinates: [number, number];
  svgPosition: [number, number]; // [x, y] on the 1000x1400 route authoring canvas
  backgroundImage: string;
  narrative: string;
  quote?: {
    arabic?: string;
    translation: string;
    source: string;
  };
  encounters?: SideEncounter[]; // Discoverable points near this waypoint
}
