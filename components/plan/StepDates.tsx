"use client";

import { useState } from "react";
import type { TripInput } from "@/lib/types";
import { computeDuration, formatDate } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface Props {
  input: TripInput;
  updateInput: (partial: Partial<TripInput>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepDates({ input, updateInput, onNext, onBack }: Props) {
  const [start, setStart] = useState(input.startDate);
  const [end, setEnd] = useState(input.endDate);

  const duration = start && end ? computeDuration(start, end) : null;
  const isValid = start && end && duration !== null && duration >= 1;

  const handleContinue = () => {
    if (!isValid || !duration) return;
    updateInput({ startDate: start, endDate: end, duration });
    onNext();
  };

  return (
    <div className="space-y-10">
      <h2 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
        When are you going?
      </h2>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-mono text-subtle uppercase tracking-wider">
            Departure
          </label>
          <input
            type="date"
            value={start}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setStart(e.target.value)}
            className="w-full bg-transparent border-b-2 border-border text-primary text-lg font-light focus:outline-none focus:border-accent py-2 transition-colors [color-scheme:light]"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-mono text-subtle uppercase tracking-wider">
            Return
          </label>
          <input
            type="date"
            value={end}
            min={start || new Date().toISOString().split("T")[0]}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full bg-transparent border-b-2 border-border text-primary text-lg font-light focus:outline-none focus:border-accent py-2 transition-colors [color-scheme:light]"
          />
        </div>

        {isValid && duration && (
          <div className="p-5 border border-accent/30 rounded-2xl bg-accent/[0.04] shadow-card">
            <p className="text-[10px] font-mono text-subtle uppercase tracking-wider">
              Trip duration
            </p>
            <p className="text-3xl font-bold text-accent mt-2">
              {duration} {duration === 1 ? "day" : "days"}
            </p>
            <p className="text-xs text-subtle mt-1 font-mono">
              {formatDate(start)} → {formatDate(end)}
            </p>
          </div>
        )}

        {end && start && !isValid && (
          <p className="text-xs text-red-500 font-mono">
            Return date must be after departure date.
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>← Back</Button>
        <Button onClick={handleContinue} disabled={!isValid} size="lg">
          Continue →
        </Button>
      </div>
    </div>
  );
}
