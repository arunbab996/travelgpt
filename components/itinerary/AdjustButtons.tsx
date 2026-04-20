"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AdjustmentType } from "@/lib/types";
import { ADJUSTMENT_LABELS } from "@/lib/types";

interface Props {
  dayIndex: number;
  onAdjust: (type: AdjustmentType, customNote?: string) => Promise<void>;
  isAdjusting: boolean;
}

const PRESET_ADJUSTMENTS: AdjustmentType[] = [
  "more_relaxed",
  "more_active",
  "add_food",
  "free_afternoon",
  "work_day",
];

export default function AdjustButtons({ onAdjust, isAdjusting }: Props) {
  const [showCustom, setShowCustom] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handlePreset = async (type: AdjustmentType) => {
    setIsOpen(false);
    await onAdjust(type);
  };

  const handleCustom = async () => {
    if (!customNote.trim()) return;
    setIsOpen(false);
    setShowCustom(false);
    await onAdjust("custom", customNote.trim());
    setCustomNote("");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isAdjusting}
        className="text-[10px] font-mono text-subtle hover:text-secondary border border-border hover:border-muted px-3 py-1.5 rounded-sm transition-all disabled:opacity-40 bg-surface"
      >
        {isAdjusting ? (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 border border-current border-t-transparent rounded-full animate-spin" />
            Adjusting...
          </span>
        ) : (
          "Adjust this day ↓"
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-2 z-10 bg-surface border border-border rounded-sm shadow-card-hover min-w-[180px] overflow-hidden"
          >
            {PRESET_ADJUSTMENTS.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handlePreset(type)}
                className="w-full text-left text-xs font-mono text-secondary hover:text-primary hover:bg-void px-4 py-2.5 transition-colors"
              >
                {ADJUSTMENT_LABELS[type]}
              </button>
            ))}

            <div className="border-t border-border" />

            {showCustom ? (
              <div className="p-3 space-y-2">
                <input
                  autoFocus
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCustom()}
                  placeholder="Describe the change..."
                  className="w-full bg-transparent border-b border-border text-primary text-xs font-mono placeholder:text-muted focus:outline-none focus:border-accent py-1 transition-colors"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCustom}
                    disabled={!customNote.trim()}
                    className="text-xs font-mono text-accent hover:text-opacity-80 transition-colors disabled:opacity-40"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCustom(false)}
                    className="text-xs font-mono text-subtle hover:text-secondary transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowCustom(true)}
                className="w-full text-left text-xs font-mono text-subtle hover:text-secondary hover:bg-void px-4 py-2.5 transition-colors"
              >
                {ADJUSTMENT_LABELS["custom"]}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
