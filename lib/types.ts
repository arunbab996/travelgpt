// ─── Trip Input ───────────────────────────────────────────────────────────────

export type TravelStyle = "chill" | "explore" | "food" | "culture";
export type BudgetRange = "budget" | "mid" | "premium" | "luxury";
export type AccommodationType = "hostel" | "budget-hotel" | "mid-hotel" | "boutique" | "airbnb";

export interface TripInput {
  // Basics
  destination: string;
  startDate: string;       // ISO date string
  endDate: string;         // ISO date string
  duration: number;        // computed in days

  // Preferences
  travelStyle: TravelStyle;
  budgetRange: BudgetRange;
  accommodationType: AccommodationType;

  // Constraints
  workHoursPerDay: number;  // 0 = no remote work
  mustVisit: string[];      // places user insists on
  thingsToAvoid: string[];  // things to skip
  otherNotes: string;       // free-form extra context
}

// ─── Itinerary Output ─────────────────────────────────────────────────────────

export interface Activity {
  name: string;
  note: string;            // Voyager's opinionated guidance
  duration?: string;       // e.g. "1.5 hours"
  timeOfDay?: string;      // e.g. "7:30 AM"
  estimatedCost?: string;  // e.g. "Free", "~$15", "~¥1,500"
  category?: "attraction" | "food" | "rest" | "transport" | "experience";
  lat?: number;
  lng?: number;
}

export interface DaySection {
  activities: Activity[];
  transition?: string;     // travel note between sections
}

export interface ItineraryDay {
  day: number;
  title: string;           // e.g. "Kyoto — Slow & Cultural"
  date?: string;           // ISO date string
  neighbourhood?: string;  // e.g. "Shinjuku → Harajuku"
  narrative?: string;      // 1-2 sentence day intro with real voice
  morning: DaySection;
  afternoon: DaySection;
  evening: DaySection;
  notes: string;           // operator-level day advice
  alternatives: Activity[]; // backup options
}

export interface TripSummary {
  headline: string;        // e.g. "7 days in Japan — Depth over breadth"
  overview: string;        // 2–3 sentence strategic summary
  keyHighlights: string[]; // 3–5 bullet highlights
  strategicAdvice: string; // Voyager's top-level opinion on the trip
  totalDays: number;
  destination: string;
}

export interface Itinerary {
  id: string;
  createdAt: string;
  input: TripInput;
  tripSummary: TripSummary;
  days: ItineraryDay[];
}

// ─── API Payloads ─────────────────────────────────────────────────────────────

export interface GenerateRequest {
  input: TripInput;
}

export interface GenerateResponse {
  itinerary: Itinerary;
}

export interface AdjustRequest {
  itinerary: Itinerary;
  dayIndex: number;
  adjustmentType: AdjustmentType;
  customNote?: string;
}

export type AdjustmentType =
  | "more_relaxed"
  | "more_active"
  | "add_food"
  | "free_afternoon"
  | "work_day"
  | "custom";

export interface AdjustResponse {
  updatedDay: ItineraryDay;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type PlanStep =
  | "destination"
  | "dates"
  | "style"
  | "budget"
  | "constraints"
  | "review";

export const PLAN_STEPS: PlanStep[] = [
  "destination",
  "dates",
  "style",
  "budget",
  "constraints",
  "review",
];

export const STEP_LABELS: Record<PlanStep, string> = {
  destination: "Where to?",
  dates: "When?",
  style: "Your style",
  budget: "Budget",
  constraints: "Constraints",
  review: "Review",
};

export const ADJUSTMENT_LABELS: Record<AdjustmentType, string> = {
  more_relaxed: "More relaxed",
  more_active: "More active",
  add_food: "Add food spots",
  free_afternoon: "Free afternoon",
  work_day: "Work day",
  custom: "Something else",
};
