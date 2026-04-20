"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import type { Itinerary, AdjustmentType } from "@/lib/types";
import TripOverview from "@/components/itinerary/TripOverview";
import DayCard from "@/components/itinerary/DayCard";

// Curated destination photos keyed by city name (lowercase)
const DESTINATION_PHOTOS: Record<string, string> = {
  tokyo:     "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1400&h=500&fit=crop&q=80",
  kyoto:     "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1400&h=500&fit=crop&q=80",
  osaka:     "https://images.unsplash.com/photo-1590559899731-a382839e5549?w=1400&h=500&fit=crop&q=80",
  lisbon:    "https://images.unsplash.com/photo-1558370781-d6196591e1f3?w=1400&h=500&fit=crop&q=80",
  porto:     "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1400&h=500&fit=crop&q=80",
  bali:      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1400&h=500&fit=crop&q=80",
  barcelona: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1400&h=500&fit=crop&q=80",
  "new york":"https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1400&h=500&fit=crop&q=80",
  paris:     "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1400&h=500&fit=crop&q=80",
  rome:      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1400&h=500&fit=crop&q=80",
  amsterdam: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1400&h=500&fit=crop&q=80",
  bangkok:   "https://images.unsplash.com/photo-1508009603885-50cf7c8dd0d5?w=1400&h=500&fit=crop&q=80",
  "chiang mai": "https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=1400&h=500&fit=crop&q=80",
  medellin:  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1400&h=500&fit=crop&q=80",
  default:   "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1400&h=500&fit=crop&q=80",
};

function getDestinationPhoto(destination: string): string {
  const lower = destination.toLowerCase();
  for (const [key, url] of Object.entries(DESTINATION_PHOTOS)) {
    if (lower.includes(key)) return url;
  }
  return DESTINATION_PHOTOS.default;
}

export default function ItineraryPage() {
  const router = useRouter();
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [adjustingIndex, setAdjustingIndex] = useState<number | null>(null);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("voyager_itinerary");
    if (!stored) { router.replace("/plan"); return; }
    try { setItinerary(JSON.parse(stored)); }
    catch { router.replace("/plan"); }
  }, [router]);

  const handleAdjust = useCallback(
    async (dayIndex: number, type: AdjustmentType, customNote?: string) => {
      if (!itinerary) return;
      setAdjustingIndex(dayIndex);
      setAdjustError(null);
      try {
        const res = await fetch("/api/adjust", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itinerary, dayIndex, adjustmentType: type, customNote }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to adjust day");
        }
        const data = await res.json();
        setItinerary((prev) => {
          if (!prev) return prev;
          const newDays = [...prev.days];
          newDays[dayIndex] = data.updatedDay;
          const updated = { ...prev, days: newDays };
          sessionStorage.setItem("voyager_itinerary", JSON.stringify(updated));
          return updated;
        });
      } catch (err) {
        setAdjustError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setAdjustingIndex(null);
      }
    },
    [itinerary]
  );

  if (!itinerary) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <p className="text-sm font-mono text-subtle animate-pulse-soft">
          Loading your itinerary...
        </p>
      </div>
    );
  }

  const heroPhoto = getDestinationPhoto(itinerary.tripSummary.destination);

  return (
    <main className="min-h-screen bg-void">

      {/* Hero image */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden print:hidden">
        <Image
          src={heroPhoto}
          alt={itinerary.tripSummary.destination}
          fill
          className="object-cover"
          unoptimized
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-void" />

        {/* Nav on top of hero */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-8 py-6 md:px-14">
          <a href="/" className="font-display font-black text-xl text-white drop-shadow">
            Voyager
          </a>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="text-xs font-mono text-white/80 hover:text-white border border-white/30 hover:border-white/60 px-3 py-1.5 rounded-sm transition-all backdrop-blur-sm"
            >
              Export PDF
            </button>
            <a
              href="/plan"
              className="text-xs font-mono text-primary bg-surface hover:bg-void px-4 py-1.5 rounded-sm transition-colors font-bold"
            >
              New trip
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-10 md:px-12 space-y-10">
        <TripOverview summary={itinerary.tripSummary} />

        {adjustError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 border border-red-200 rounded-sm bg-red-50"
          >
            <p className="text-sm text-red-600 font-mono">{adjustError}</p>
          </motion.div>
        )}

        <div className="space-y-3">
          <p className="text-xs font-mono text-subtle uppercase tracking-[0.2em] mb-6">
            Day by day
          </p>
          {itinerary.days.map((day, i) => (
            <DayCard
              key={`${day.day}-${day.title}`}
              day={day}
              dayIndex={i}
              onAdjust={handleAdjust}
              adjustingIndex={adjustingIndex}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center justify-between pt-6 border-t border-border print:hidden"
        >
          <p className="text-sm font-mono text-subtle">
            {itinerary.tripSummary.totalDays} days · {itinerary.tripSummary.destination}
          </p>
          <div className="flex gap-4">
            <button type="button" onClick={() => window.print()} className="text-sm font-mono text-subtle hover:text-secondary transition-colors">
              Export PDF
            </button>
            <a href="/plan" className="text-sm font-mono text-subtle hover:text-accent transition-colors">
              Plan another →
            </a>
          </div>
        </motion.div>
      </div>

      <style jsx global>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background: white; color: black; }
        }
      `}</style>
    </main>
  );
}
