"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import type { ItineraryDay, Activity, AdjustmentType } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import AdjustButtons from "./AdjustButtons";
import type { MapActivity } from "./DayMap";

const DayMap = dynamic(() => import("./DayMap"), { ssr: false });

interface Props {
  day: ItineraryDay;
  dayIndex: number;
  onAdjust: (dayIndex: number, type: AdjustmentType, customNote?: string) => Promise<void>;
  adjustingIndex: number | null;
}

const CATEGORY_COLOR: Record<string, string> = {
  food:       "bg-amber-400",
  attraction: "bg-accent/60",
  experience: "bg-highlight/60",
  rest:       "bg-muted",
  transport:  "bg-border",
};

function ActivityItem({ activity, index }: { activity: Activity; index: number }) {
  const dotColor = CATEGORY_COLOR[activity.category ?? ""] ?? "bg-muted";

  return (
    <div className="flex gap-4">
      {/* Number + line */}
      <div className="flex flex-col items-center shrink-0 pt-0.5">
        <div className="w-5 h-5 rounded-full border border-highlight/50 flex items-center justify-center text-[9px] font-mono font-semibold text-highlight shrink-0 bg-surface">
          {index}
        </div>
        <div className="w-px flex-1 bg-border mt-1.5" />
      </div>

      {/* Content */}
      <div className="pb-5 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {activity.timeOfDay && (
              <span className="text-xs font-mono text-subtle shrink-0">
                {activity.timeOfDay}
              </span>
            )}
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
            <p className="text-base text-primary font-medium truncate">{activity.name}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-xs font-mono">
            {activity.estimatedCost && (
              <span className="text-highlight">{activity.estimatedCost}</span>
            )}
            {activity.estimatedCost && activity.duration && (
              <span className="text-muted">·</span>
            )}
            {activity.duration && <span className="text-subtle">{activity.duration}</span>}
          </div>
        </div>
        <p className="text-sm text-secondary leading-relaxed mt-2">{activity.note}</p>
      </div>
    </div>
  );
}

export default function DayCard({ day, dayIndex, onAdjust, adjustingIndex }: Props) {
  const [expanded, setExpanded] = useState(dayIndex === 0);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const isAdjusting = adjustingIndex === dayIndex;

  const allActivities = useMemo(() => {
    const items: Array<Activity & { sectionLabel: string }> = [];
    (day.morning?.activities ?? []).forEach((a) => items.push({ ...a, sectionLabel: "morning" }));
    (day.afternoon?.activities ?? []).forEach((a) => items.push({ ...a, sectionLabel: "afternoon" }));
    (day.evening?.activities ?? []).forEach((a) => items.push({ ...a, sectionLabel: "evening" }));
    return items;
  }, [day]);

  const mapActivities = useMemo<MapActivity[]>(() => {
    return allActivities
      .filter((a) => a.lat && a.lng)
      .map((a) => ({
        name: a.name,
        lat: a.lat!,
        lng: a.lng!,
        index: allActivities.indexOf(a) + 1,
        timeOfDay: a.timeOfDay,
      }));
  }, [allActivities]);

  const morningCount = day.morning?.activities?.length ?? 0;
  const afternoonCount = day.afternoon?.activities?.length ?? 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: dayIndex * 0.05, duration: 0.4 }}
      className={`bg-surface rounded-sm border transition-all duration-200 ${
        isAdjusting
          ? "border-highlight/40 opacity-60 shadow-card"
          : expanded
          ? "border-border shadow-card-hover"
          : "border-border shadow-card hover:shadow-card-hover"
      }`}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-[10px] font-mono text-muted shrink-0 tabular-nums w-10">
            Day {day.day}
          </span>
          <div className="min-w-0">
            <p className="text-base text-primary font-semibold truncate">{day.title}</p>
            <div className="flex items-center gap-2 mt-0.5">
              {day.date && (
                <p className="text-xs font-mono text-subtle">{formatDate(day.date)}</p>
              )}
              {day.neighbourhood && (
                <>
                  <span className="text-muted text-xs">·</span>
                  <p className="text-xs font-mono text-muted truncate">{day.neighbourhood}</p>
                </>
              )}
            </div>
          </div>
        </div>
        <span
          className={`text-xs font-mono text-muted transition-transform duration-200 shrink-0 ml-4 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          ↓
        </span>
      </button>

      {/* Expanded */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-border pt-5 space-y-5">

              {/* Narrative */}
              {day.narrative && (
                <p className="text-sm text-secondary leading-relaxed italic border-l-2 border-highlight/40 pl-3">
                  {day.narrative}
                </p>
              )}

              {/* Activity timeline */}
              {allActivities.length > 0 && (
                <div>
                  {allActivities.map((activity, i) => {
                    const globalIndex = i + 1;
                    const showMorningTransition =
                      day.morning?.transition && i === morningCount - 1 && afternoonCount > 0;
                    const showAfternoonTransition =
                      day.afternoon?.transition &&
                      i === morningCount + afternoonCount - 1 &&
                      (day.evening?.activities?.length ?? 0) > 0;

                    return (
                      <div key={i}>
                        <ActivityItem activity={activity} index={globalIndex} />
                        {(showMorningTransition || showAfternoonTransition) && (
                          <div className="flex gap-4 mb-1">
                            <div className="w-5 shrink-0" />
                            <p className="text-[10px] font-mono text-muted italic pb-3 -mt-3">
                              {showMorningTransition
                                ? day.morning?.transition
                                : day.afternoon?.transition}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Map */}
              {mapActivities.length >= 2 && (
                <DayMap activities={mapActivities} />
              )}

              {/* Day notes */}
              {day.notes && (
                <div className="pt-1 border-t border-border/60">
                  <p className="text-[10px] font-mono text-subtle italic leading-relaxed">
                    {day.notes}
                  </p>
                </div>
              )}

              {/* Alternatives */}
              {day.alternatives && day.alternatives.length > 0 && (
                <div className="border-t border-border/60 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAlternatives(!showAlternatives)}
                    className="text-[10px] font-mono text-subtle hover:text-secondary transition-colors"
                  >
                    {showAlternatives ? "Hide" : "Show"} alternatives ({day.alternatives.length})
                  </button>
                  <AnimatePresence>
                    {showAlternatives && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-3 space-y-3 overflow-hidden"
                      >
                        {day.alternatives.map((alt, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <span className="text-xs font-mono text-muted mt-0.5 shrink-0">·</span>
                            <div>
                              <p className="text-xs text-primary font-medium">{alt.name}</p>
                              <p className="text-[10px] text-secondary leading-relaxed mt-0.5">{alt.note}</p>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Adjust */}
              <div className="pt-1">
                <AdjustButtons dayIndex={dayIndex} onAdjust={async (t, c) => onAdjust(dayIndex, t, c)} isAdjusting={isAdjusting} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
