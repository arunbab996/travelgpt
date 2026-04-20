"use client";

import type { TripInput, TravelStyle } from "@/lib/types";
import Button from "@/components/ui/Button";

interface Props {
  input: TripInput;
  updateInput: (partial: Partial<TripInput>) => void;
  onNext: () => void;
  onBack: () => void;
}

const STYLES: {
  value: TravelStyle;
  label: string;
  emoji: string;
  description: string;
  example: string;
}[] = [
  {
    value: "chill",
    label: "Chill",
    emoji: "☕",
    description: "Slow mornings. Long coffee. No rush.",
    example: "Sleep in → café → one activity → sunset",
  },
  {
    value: "explore",
    label: "Explore",
    emoji: "🧭",
    description: "See the city properly. Move with intention.",
    example: "Early start → neighbourhoods → museums → evening out",
  },
  {
    value: "food",
    label: "Food",
    emoji: "🍜",
    description: "The trip is the meal. Activities support the eating.",
    example: "Market breakfast → street food → lunch spot → food tour",
  },
  {
    value: "culture",
    label: "Culture",
    emoji: "🏛",
    description: "History, art, temples. Substance over speed.",
    example: "Museum → historic district → gallery → traditional dinner",
  },
];

export default function StepStyle({ input, updateInput, onNext, onBack }: Props) {
  const selected = input.travelStyle;

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
          What&apos;s your travel style?
        </h2>
        <p className="text-sm text-secondary mt-3 leading-relaxed">
          This shapes every day. Voyager uses this as a filter for everything.
        </p>
      </div>

      <div className="space-y-2.5">
        {STYLES.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => updateInput({ travelStyle: s.value })}
            className={`w-full text-left p-4 border rounded-2xl transition-all duration-150 ${
              selected === s.value
                ? "border-accent bg-accent/[0.06] shadow-card-focus"
                : "border-border hover:border-muted bg-surface shadow-card"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5 shrink-0">{s.emoji}</span>
                <div>
                  <p className="text-sm text-primary font-semibold">{s.label}</p>
                  <p className="text-xs text-secondary mt-0.5">{s.description}</p>
                  <p className="text-[10px] text-subtle font-mono mt-2">{s.example}</p>
                </div>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                  selected === s.value
                    ? "border-accent bg-accent"
                    : "border-border"
                }`}
              >
                {selected === s.value && (
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} size="lg">Continue →</Button>
      </div>
    </div>
  );
}
