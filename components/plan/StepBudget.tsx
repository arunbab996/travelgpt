"use client";

import type { TripInput, BudgetRange, AccommodationType } from "@/lib/types";
import Button from "@/components/ui/Button";

interface Props {
  input: TripInput;
  updateInput: (partial: Partial<TripInput>) => void;
  onNext: () => void;
  onBack: () => void;
}

const BUDGET_OPTIONS: { value: BudgetRange; label: string; daily: string; description: string; emoji: string }[] = [
  { value: "budget",  label: "Budget",     emoji: "🎒", daily: "< $50/day",    description: "Hostels, street food, local transport" },
  { value: "mid",     label: "Mid-range",  emoji: "🏨", daily: "$50–150/day",  description: "Comfortable hotels, sit-down meals, some splurges" },
  { value: "premium", label: "Premium",    emoji: "✨", daily: "$150–300/day", description: "Boutique stays, quality restaurants, experiences" },
  { value: "luxury",  label: "Luxury",     emoji: "🥂", daily: "$300+/day",    description: "Best-in-class, no compromises" },
];

const ACCOMMODATION_OPTIONS: { value: AccommodationType; label: string }[] = [
  { value: "hostel",       label: "Hostel" },
  { value: "budget-hotel", label: "Budget hotel" },
  { value: "mid-hotel",    label: "Mid-range hotel" },
  { value: "boutique",     label: "Boutique / design" },
  { value: "airbnb",       label: "Airbnb / apartment" },
];

export default function StepBudget({ input, updateInput, onNext, onBack }: Props) {
  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
          Budget &amp; stay
        </h2>
        <p className="text-sm text-secondary mt-3 leading-relaxed">
          This determines the quality tier of everything Voyager recommends.
        </p>
      </div>

      {/* Budget range */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-muted uppercase tracking-wider">
          Daily budget
        </p>
        <div className="space-y-2">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateInput({ budgetRange: opt.value })}
              className={`w-full text-left p-4 border rounded-2xl transition-all ${
                input.budgetRange === opt.value
                  ? "border-accent bg-accent/[0.06] shadow-card-focus"
                  : "border-border hover:border-muted bg-surface shadow-card"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-lg shrink-0">{opt.emoji}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-primary font-semibold">{opt.label}</span>
                      <span className="text-[10px] font-mono text-muted">{opt.daily}</span>
                    </div>
                    <p className="text-xs text-secondary mt-0.5">{opt.description}</p>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                    input.budgetRange === opt.value
                      ? "border-accent bg-accent"
                      : "border-border"
                  }`}
                >
                  {input.budgetRange === opt.value && (
                    <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accommodation */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-muted uppercase tracking-wider">
          Accommodation preference
        </p>
        <div className="flex flex-wrap gap-2">
          {ACCOMMODATION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateInput({ accommodationType: opt.value })}
              className={`text-xs font-mono px-4 py-2 rounded-full border transition-all ${
                input.accommodationType === opt.value
                  ? "border-accent bg-accent text-white shadow-sm"
                  : "border-border text-secondary hover:border-muted bg-surface"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} size="lg">Continue →</Button>
      </div>
    </div>
  );
}
