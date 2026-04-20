"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { TripInput, PlanStep } from "@/lib/types";
import { PLAN_STEPS, STEP_LABELS } from "@/lib/types";
import { computeDuration } from "@/lib/utils";

import StepDestination from "@/components/plan/StepDestination";
import StepDates from "@/components/plan/StepDates";
import StepStyle from "@/components/plan/StepStyle";
import StepBudget from "@/components/plan/StepBudget";
import StepConstraints from "@/components/plan/StepConstraints";
import StepReview from "@/components/plan/StepReview";

const EMPTY_INPUT: TripInput = {
  destination: "",
  startDate: "",
  endDate: "",
  duration: 0,
  travelStyle: "explore",
  budgetRange: "mid",
  accommodationType: "mid-hotel",
  workHoursPerDay: 0,
  mustVisit: [],
  thingsToAvoid: [],
  otherNotes: "",
};

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 32 : -32, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir: number) => ({
    x: dir > 0 ? -32 : 32,
    opacity: 0,
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
  }),
};

const LOADING_MESSAGES = [
  "Scouting the best neighbourhoods…",
  "Checking opening hours and crowds…",
  "Curating meals that aren't tourist traps…",
  "Mapping day-by-day movement…",
  "Factoring in your travel style…",
  "Adding the local secrets…",
  "Almost there — fine-tuning the timing…",
];

function GeneratingOverlay({ destination, duration }: { destination: string; duration: number }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-void z-50 flex flex-col items-center justify-center gap-10 px-8"
    >
      {/* Animated compass ring */}
      <div className="relative w-20 h-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-border border-t-accent"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border border-dashed border-border"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display font-black text-xl text-accent">V</span>
        </div>
      </div>

      {/* Copy */}
      <div className="text-center space-y-2">
        <p className="font-display font-black text-3xl text-primary">
          Building your plan
        </p>
        <p className="text-base font-medium text-accent tracking-tight">
          {destination}
        </p>
        {duration > 0 && (
          <p className="text-xs font-mono text-muted">
            {duration} days
          </p>
        )}
      </div>

      {/* Rotating status message */}
      <div className="h-6 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={msgIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="text-xs font-mono text-subtle text-center"
          >
            {LOADING_MESSAGES[msgIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      <div className="w-56 h-0.5 bg-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "88%" }}
          transition={{ duration: 20, ease: "easeOut" }}
          className="h-full bg-accent rounded-full"
        />
      </div>
    </motion.div>
  );
}

export default function PlanPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<PlanStep>("destination");
  const [direction, setDirection] = useState(1);
  const [input, setInput] = useState<TripInput>(() => {
    if (typeof window !== "undefined") {
      const prefill = sessionStorage.getItem("voyager_prefill_destination");
      if (prefill) {
        sessionStorage.removeItem("voyager_prefill_destination");
        return { ...EMPTY_INPUT, destination: prefill };
      }
    }
    return EMPTY_INPUT;
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentIndex = PLAN_STEPS.indexOf(currentStep);

  const updateInput = useCallback((partial: Partial<TripInput>) => {
    setInput((prev) => ({ ...prev, ...partial }));
  }, []);

  const goNext = useCallback(() => {
    if (currentIndex < PLAN_STEPS.length - 1) {
      setDirection(1);
      setCurrentStep(PLAN_STEPS[currentIndex + 1]);
    }
  }, [currentIndex]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentStep(PLAN_STEPS[currentIndex - 1]);
    }
  }, [currentIndex]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    const finalInput: TripInput = {
      ...input,
      duration: computeDuration(input.startDate, input.endDate),
    };

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: finalInput }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate itinerary");
      }

      const data = await res.json();
      sessionStorage.setItem("voyager_itinerary", JSON.stringify(data.itinerary));
      router.push("/itinerary");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsGenerating(false);
    }
  };

  const stepProps = { input, updateInput, onNext: goNext, onBack: goPrev };

  return (
    <>
      {/* Generating full-screen overlay */}
      <AnimatePresence>
        {isGenerating && (
          <GeneratingOverlay
            destination={input.destination}
            duration={computeDuration(input.startDate, input.endDate)}
          />
        )}
      </AnimatePresence>

      <main className="min-h-screen bg-void flex flex-col">

        {/* Top bar */}
        <div className="flex items-center justify-between px-8 py-6 md:px-14">
          <a
            href="/"
            className="font-display font-black text-xl text-primary hover:text-accent transition-colors"
          >
            Voyager
          </a>

          {/* Step progress */}
          <div className="flex items-center gap-1.5">
            {PLAN_STEPS.map((step, i) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-all duration-400 ${
                  i < currentIndex
                    ? "w-6 bg-accent"
                    : i === currentIndex
                    ? "w-10 bg-accent/70"
                    : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>

          <span className="text-[10px] font-mono text-muted tabular-nums">
            {currentIndex + 1} / {PLAN_STEPS.length}
          </span>
        </div>

        {/* Step content — vertically centered */}
        <div className="flex-1 flex items-center justify-center px-6 pb-16 md:px-12">
          <div className="w-full max-w-lg">
            {/* Step label */}
            <AnimatePresence mode="wait">
              <motion.p
                key={currentStep + "-label"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-[10px] font-mono tracking-[0.2em] text-muted uppercase mb-8"
              >
                {STEP_LABELS[currentStep]}
              </motion.p>
            </AnimatePresence>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {currentStep === "destination" && <StepDestination {...stepProps} />}
                {currentStep === "dates"       && <StepDates       {...stepProps} />}
                {currentStep === "style"       && <StepStyle       {...stepProps} />}
                {currentStep === "budget"      && <StepBudget      {...stepProps} />}
                {currentStep === "constraints" && <StepConstraints {...stepProps} />}
                {currentStep === "review"      && (
                  <StepReview
                    {...stepProps}
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                    error={error}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </>
  );
}
