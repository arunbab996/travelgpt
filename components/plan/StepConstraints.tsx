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

const WORK_OPTIONS = [
  { value: 0, label: "Not working" },
  { value: 2, label: "2h / day" },
  { value: 4, label: "4h / day" },
  { value: 6, label: "6h / day" },
  { value: 8, label: "Full day" },
];

export default function StepConstraints({ input, updateInput, onNext, onBack }: Props) {
  const [mustVisitInput, setMustVisitInput] = useState("");
  const [avoidInput, setAvoidInput] = useState("");

  const addMustVisit = () => {
    const trimmed = mustVisitInput.trim();
    if (trimmed && !input.mustVisit.includes(trimmed)) {
      updateInput({ mustVisit: [...input.mustVisit, trimmed] });
    }
    setMustVisitInput("");
  };

  const removeMustVisit = (item: string) => {
    updateInput({ mustVisit: input.mustVisit.filter((x) => x !== item) });
  };

  const addAvoid = () => {
    const trimmed = avoidInput.trim();
    if (trimmed && !input.thingsToAvoid.includes(trimmed)) {
      updateInput({ thingsToAvoid: [...input.thingsToAvoid, trimmed] });
    }
    setAvoidInput("");
  };

  const removeAvoid = (item: string) => {
    updateInput({ thingsToAvoid: input.thingsToAvoid.filter((x) => x !== item) });
  };

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
          Constraints
        </h2>
        <p className="text-sm text-secondary mt-3 leading-relaxed">
          This is where Voyager gets useful. Be honest — it adjusts everything around your real life.
        </p>
      </div>

      {/* Work hours */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
          Remote work hours per day
        </p>
        <div className="flex flex-wrap gap-2">
          {WORK_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateInput({ workHoursPerDay: opt.value })}
              className={`text-xs font-mono px-4 py-2 rounded-sm border transition-all ${
                input.workHoursPerDay === opt.value
                  ? "border-accent bg-accent text-surface"
                  : "border-border text-secondary hover:border-muted bg-surface"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {input.workHoursPerDay > 0 && (
          <p className="text-xs text-subtle font-mono">
            Voyager will protect morning blocks for deep work.
          </p>
        )}
      </div>

      {/* Must-visit */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
          Must-visit places (optional)
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={mustVisitInput}
            onChange={(e) => setMustVisitInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addMustVisit()}
            placeholder="e.g. Senso-ji Temple"
            className="flex-1 bg-transparent border-b-2 border-border text-primary text-sm font-light placeholder:text-muted focus:outline-none focus:border-accent py-2 transition-colors"
          />
          <button
            type="button"
            onClick={addMustVisit}
            className="text-xs font-mono text-subtle hover:text-accent transition-colors px-2"
          >
            + Add
          </button>
        </div>
        {input.mustVisit.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {input.mustVisit.map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 bg-surface border border-border rounded-sm text-secondary shadow-card"
              >
                {item}
                <button
                  type="button"
                  onClick={() => removeMustVisit(item)}
                  className="text-muted hover:text-red-500 transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Things to avoid */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
          Things to avoid (optional)
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={avoidInput}
            onChange={(e) => setAvoidInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addAvoid()}
            placeholder="e.g. touristy areas, clubs"
            className="flex-1 bg-transparent border-b-2 border-border text-primary text-sm font-light placeholder:text-muted focus:outline-none focus:border-accent py-2 transition-colors"
          />
          <button
            type="button"
            onClick={addAvoid}
            className="text-xs font-mono text-subtle hover:text-accent transition-colors px-2"
          >
            + Add
          </button>
        </div>
        {input.thingsToAvoid.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {input.thingsToAvoid.map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 bg-surface border border-border rounded-sm text-secondary shadow-card"
              >
                {item}
                <button
                  type="button"
                  onClick={() => removeAvoid(item)}
                  className="text-muted hover:text-red-500 transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Extra notes */}
      <div className="space-y-3">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
          Anything else? (optional)
        </p>
        <textarea
          value={input.otherNotes}
          onChange={(e) => updateInput({ otherNotes: e.target.value })}
          placeholder="e.g. I'm vegetarian, I hate museums, I want to find a co-working space..."
          rows={3}
          className="w-full bg-surface border border-border rounded-sm text-primary text-sm font-light placeholder:text-muted focus:outline-none focus:border-accent p-3 transition-colors resize-none shadow-card"
        />
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} size="lg">Review trip →</Button>
      </div>
    </div>
  );
}
