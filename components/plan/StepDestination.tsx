"use client";

import { useState } from "react";
import type { TripInput } from "@/lib/types";
import Button from "@/components/ui/Button";

interface Props {
  input: TripInput;
  updateInput: (partial: Partial<TripInput>) => void;
  onNext: () => void;
  onBack: () => void;
}

const SUGGESTIONS = [
  "Tokyo, Japan",
  "Lisbon, Portugal",
  "Bali, Indonesia",
  "Barcelona, Spain",
  "Kyoto, Japan",
  "Chiang Mai, Thailand",
  "Medellín, Colombia",
  "Porto, Portugal",
];

export default function StepDestination({ input, updateInput, onNext }: Props) {
  const [value, setValue] = useState(input.destination);

  const handleContinue = () => {
    if (!value.trim()) return;
    updateInput({ destination: value.trim() });
    onNext();
  };

  return (
    <div className="space-y-10">
      <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
        Where are you going?
      </h2>

      <div className="space-y-2">
        <input
          autoFocus
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
          placeholder="City, country or region"
          className="w-full bg-transparent border-b-2 border-border text-primary text-xl font-light placeholder:text-muted focus:outline-none focus:border-accent py-3 transition-colors"
        />
        <p className="text-xs text-subtle font-mono">
          Be specific — &quot;Tokyo&quot; works better than &quot;Japan&quot;
        </p>
      </div>

      {/* Suggestions */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
          Popular with remote workers
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setValue(s)}
              className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-all ${
                value === s
                  ? "border-accent bg-accent text-white shadow-sm"
                  : "border-border text-subtle hover:border-muted hover:text-secondary bg-surface"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Button onClick={handleContinue} disabled={!value.trim()} size="lg">
        Continue →
      </Button>
    </div>
  );
}
