"use client";

import { motion } from "framer-motion";
import type { TripSummary } from "@/lib/types";

interface Props {
  summary: TripSummary;
}

export default function TripOverview({ summary }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 pb-10 border-b border-border"
    >
      {/* Label */}
      <p className="text-[10px] font-mono tracking-[0.2em] text-subtle uppercase">
        Your trip
      </p>

      {/* Headline */}
      <h1 className="font-bold text-3xl md:text-4xl text-primary leading-tight">
        {summary.headline}
      </h1>

      {/* Overview */}
      <p className="text-base text-secondary leading-relaxed max-w-2xl">
        {summary.overview}
      </p>

      {/* Highlights */}
      <div className="space-y-2.5">
        {summary.keyHighlights.map((h, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-highlight shrink-0 mt-2" />
            <p className="text-base text-secondary">{h}</p>
          </div>
        ))}
      </div>

      {/* Voyager's take */}
      <div className="p-5 border border-border rounded-sm bg-surface shadow-card">
        <p className="text-[10px] font-mono text-subtle uppercase tracking-wider mb-3">
          Voyager&apos;s take
        </p>
        <p className="text-sm text-primary font-medium leading-relaxed italic">
          &ldquo;{summary.strategicAdvice}&rdquo;
        </p>
      </div>
    </motion.div>
  );
}
