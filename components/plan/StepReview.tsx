"use client";

import type { TripInput } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface Props {
  input: TripInput;
  updateInput: (partial: Partial<TripInput>) => void;
  onNext: () => void;
  onBack: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  error: string | null;
}

const LABEL_MAP = {
  travelStyle:       { chill: "Chill", explore: "Explore", food: "Food-focused", culture: "Culture" },
  budgetRange:       { budget: "Budget", mid: "Mid-range", premium: "Premium", luxury: "Luxury" },
  accommodationType: {
    hostel: "Hostel", "budget-hotel": "Budget hotel",
    "mid-hotel": "Mid-range hotel", boutique: "Boutique hotel", airbnb: "Airbnb",
  },
};

export default function StepReview({ input, onBack, onGenerate, isGenerating, error }: Props) {
  const rows: { label: string; value: string }[] = [
    { label: "Destination", value: input.destination },
    {
      label: "Dates",
      value: input.startDate && input.endDate
        ? `${formatDate(input.startDate)} → ${formatDate(input.endDate)}`
        : "Not set",
    },
    { label: "Duration",      value: input.duration ? `${input.duration} days` : "—" },
    { label: "Travel style",  value: LABEL_MAP.travelStyle[input.travelStyle] || input.travelStyle },
    { label: "Budget",        value: LABEL_MAP.budgetRange[input.budgetRange] || input.budgetRange },
    { label: "Accommodation", value: LABEL_MAP.accommodationType[input.accommodationType] || input.accommodationType },
    {
      label: "Remote work",
      value: input.workHoursPerDay === 0 ? "Not working" : `${input.workHoursPerDay}h / day`,
    },
    {
      label: "Must visit",
      value: input.mustVisit.length > 0 ? input.mustVisit.join(", ") : "Nothing specific",
    },
    {
      label: "Avoiding",
      value: input.thingsToAvoid.length > 0 ? input.thingsToAvoid.join(", ") : "Nothing specific",
    },
  ];

  if (input.otherNotes) {
    rows.push({ label: "Notes", value: input.otherNotes });
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
          Looks right?
        </h2>
        <p className="text-sm text-secondary mt-3 leading-relaxed">
          Voyager will use this to build your plan. Go back and tweak anything first.
        </p>
      </div>

      {/* Summary card */}
      <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={`flex items-start gap-4 px-5 py-3.5 ${
              i !== rows.length - 1 ? "border-b border-border/60" : ""
            }`}
          >
            <span className="text-[10px] font-mono text-muted uppercase tracking-wider w-28 shrink-0 pt-0.5">
              {row.label}
            </span>
            <span className="text-sm text-primary">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 border border-red-200 rounded-xl bg-red-50">
          <p className="text-xs text-red-600 font-mono">{error}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack} disabled={isGenerating}>
          ← Back
        </Button>
        <Button onClick={onGenerate} loading={isGenerating} size="lg">
          Generate my plan →
        </Button>
      </div>
    </div>
  );
}
