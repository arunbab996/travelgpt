"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import PageNav from "@/components/ui/PageNav";

interface CheckItem {
  item: string;
  note?: string;
  required: "required" | "usually" | "sometimes";
}

interface VisaChecklist {
  name: string;
  processingTime: string;
  fee: string;
  validity: string;
  sections: { title: string; items: CheckItem[] }[];
}

const CHECKLISTS: Record<string, VisaChecklist> = {
  schengen: {
    name: "Schengen Short-Stay Visa",
    processingTime: "15–30 days",
    fee: "€80 (adults)",
    validity: "Up to 90 days / 180-day period",
    sections: [
      {
        title: "Application Form & Identity",
        items: [
          { item: "Completed Schengen visa application form", required: "required" },
          { item: "Valid passport (valid 3+ months beyond stay, 2 blank pages)", required: "required" },
          { item: "Passport-size photos (35x45mm, white background, taken within 3 months)", required: "required" },
          { item: "Copy of previous passports / visas", required: "sometimes" },
        ],
      },
      {
        title: "Travel Plans",
        items: [
          { item: "Flight itinerary / provisional booking (not confirmed ticket)", required: "required", note: "Most consulates accept a provisional itinerary" },
          { item: "Hotel bookings / accommodation confirmation", required: "required" },
          { item: "Day-by-day travel itinerary", required: "usually", note: "Shows you have a structured plan" },
          { item: "Travel insurance (min. €30,000 cover, valid across Schengen)", required: "required" },
        ],
      },
      {
        title: "Financial Proof",
        items: [
          { item: "Bank statements (last 3–6 months)", required: "required" },
          { item: "Proof of employment (letter from employer with salary)", required: "required" },
          { item: "Recent payslips (last 3 months)", required: "usually" },
          { item: "Sponsorship letter (if someone else funds the trip)", required: "sometimes" },
          { item: "Sponsor's bank statements", required: "sometimes" },
        ],
      },
      {
        title: "Ties to Home Country",
        items: [
          { item: "Employment letter / leave approval from employer", required: "required" },
          { item: "Business registration (if self-employed)", required: "sometimes" },
          { item: "Property ownership documents", required: "sometimes" },
          { item: "Family ties evidence (marriage certificate, birth certificates)", required: "sometimes" },
        ],
      },
      {
        title: "Cover Letter",
        items: [
          { item: "Personal cover letter explaining trip purpose and return intent", required: "required", note: "Strongly recommended for all applications" },
          { item: "Invitation letter (if visiting friends/family)", required: "sometimes" },
        ],
      },
    ],
  },
  uk: {
    name: "UK Standard Visitor Visa",
    processingTime: "3 weeks (standard)",
    fee: "£115",
    validity: "Up to 6 months",
    sections: [
      {
        title: "Application & Identity",
        items: [
          { item: "Online application form (gov.uk)", required: "required" },
          { item: "Valid passport (at least 6 months validity)", required: "required" },
          { item: "Biometric enrolment at visa application centre", required: "required" },
          { item: "Previous passports / travel history", required: "usually" },
        ],
      },
      {
        title: "Travel Plans",
        items: [
          { item: "Flight itinerary / booking reference", required: "usually" },
          { item: "Accommodation bookings (hotel or host's address)", required: "required" },
          { item: "Detailed itinerary of activities", required: "usually" },
        ],
      },
      {
        title: "Financial Proof",
        items: [
          { item: "Bank statements (last 6 months, showing healthy balance)", required: "required" },
          { item: "Proof of income / employment", required: "required" },
          { item: "Evidence of funds to cover entire trip cost", required: "required" },
          { item: "Sponsor's financial evidence (if sponsored)", required: "sometimes" },
        ],
      },
      {
        title: "Ties to Home Country",
        items: [
          { item: "Employment letter confirming job and approved leave", required: "required" },
          { item: "Business proof (if self-employed)", required: "sometimes" },
          { item: "Property / lease agreement", required: "sometimes" },
          { item: "Family ties (dependents, assets)", required: "sometimes" },
        ],
      },
      {
        title: "Cover Letter",
        items: [
          { item: "Cover letter explaining purpose, duration, and ties to home", required: "required" },
          { item: "Invitation letter from UK host", required: "sometimes" },
          { item: "Host's proof of UK residence / status", required: "sometimes" },
        ],
      },
    ],
  },
  us: {
    name: "US B1/B2 Tourist / Business Visa",
    processingTime: "Weeks to months (varies by consulate)",
    fee: "$185 (non-refundable)",
    validity: "Up to 10 years (entry up to 6 months)",
    sections: [
      {
        title: "Application",
        items: [
          { item: "DS-160 online application form", required: "required" },
          { item: "Valid passport (valid 6+ months beyond stay)", required: "required" },
          { item: "Visa application fee payment receipt (MRV fee)", required: "required" },
          { item: "Interview appointment confirmation", required: "required" },
          { item: "Passport-size photo (51x51mm, white background)", required: "required" },
        ],
      },
      {
        title: "Travel Plans",
        items: [
          { item: "Flight itinerary / booking", required: "usually" },
          { item: "Hotel / accommodation bookings", required: "usually" },
          { item: "Travel itinerary", required: "usually" },
        ],
      },
      {
        title: "Financial Proof",
        items: [
          { item: "Bank statements (last 3–6 months)", required: "required" },
          { item: "Evidence of sufficient funds for stay", required: "required" },
          { item: "Sponsor's financial documents (if applicable)", required: "sometimes" },
        ],
      },
      {
        title: "Strong Ties to Home Country (critical for B2)",
        items: [
          { item: "Employment letter with job title, salary, approved leave", required: "required" },
          { item: "Business documents (if self-employed)", required: "sometimes" },
          { item: "Property deeds / lease", required: "sometimes" },
          { item: "Family responsibilities (dependents)", required: "sometimes" },
          { item: "Evidence of previous travel and compliance with visa rules", required: "sometimes" },
        ],
      },
      {
        title: "Cover Letter",
        items: [
          { item: "Cover letter explaining purpose, itinerary, and intent to return", required: "required" },
          { item: "Invitation letter from US contact (if applicable)", required: "sometimes" },
        ],
      },
    ],
  },
  canada: {
    name: "Canada Temporary Resident Visa (TRV)",
    processingTime: "4–8 weeks",
    fee: "CAD $100",
    validity: "Up to 10 years or passport expiry",
    sections: [
      {
        title: "Application",
        items: [
          { item: "IMM 5257 application form (online or paper)", required: "required" },
          { item: "Valid passport (valid for duration of stay)", required: "required" },
          { item: "Passport photos (35x45mm)", required: "required" },
          { item: "Biometrics (if applicable)", required: "required" },
        ],
      },
      {
        title: "Travel Plans",
        items: [
          { item: "Flight itinerary / booking reference", required: "usually" },
          { item: "Hotel or accommodation confirmation", required: "usually" },
          { item: "Travel itinerary", required: "usually" },
        ],
      },
      {
        title: "Financial Proof",
        items: [
          { item: "Bank statements (last 4–6 months)", required: "required" },
          { item: "Proof of employment / income", required: "required" },
          { item: "Evidence of assets (property, investments)", required: "sometimes" },
          { item: "Sponsor's financial evidence (if applicable)", required: "sometimes" },
        ],
      },
      {
        title: "Ties to Home Country",
        items: [
          { item: "Employment letter confirming return to job", required: "required" },
          { item: "Business registration (self-employed)", required: "sometimes" },
          { item: "Property / lease documents", required: "sometimes" },
        ],
      },
      {
        title: "Cover Letter",
        items: [
          { item: "Cover letter outlining purpose, plans, and ties to home", required: "required" },
          { item: "Invitation letter (IMM 5476 if visiting family)", required: "sometimes" },
        ],
      },
    ],
  },
  australia: {
    name: "Australia Tourist Visa (subclass 600)",
    processingTime: "20–40 days",
    fee: "AUD $190",
    validity: "Up to 12 months, stays up to 3 months",
    sections: [
      {
        title: "Application",
        items: [
          { item: "Online application via ImmiAccount", required: "required" },
          { item: "Valid passport", required: "required" },
          { item: "Passport-size photos", required: "required" },
          { item: "Health examination (if required for nationality)", required: "sometimes" },
        ],
      },
      {
        title: "Travel Plans",
        items: [
          { item: "Flight itinerary", required: "usually" },
          { item: "Accommodation bookings", required: "usually" },
          { item: "Planned activities / itinerary", required: "usually" },
          { item: "Travel insurance", required: "usually" },
        ],
      },
      {
        title: "Financial Proof",
        items: [
          { item: "Bank statements (last 3–6 months, showing AUD $5,000+ min.)", required: "required" },
          { item: "Proof of employment and salary", required: "required" },
          { item: "Evidence of assets", required: "sometimes" },
        ],
      },
      {
        title: "Ties to Home Country",
        items: [
          { item: "Employment letter with approved leave", required: "required" },
          { item: "Property ownership / lease", required: "sometimes" },
          { item: "Family ties / dependents", required: "sometimes" },
        ],
      },
      {
        title: "Cover Letter",
        items: [
          { item: "Cover letter explaining trip purpose and return intent", required: "required" },
        ],
      },
    ],
  },
};

const VISA_OPTIONS = [
  { key: "schengen", label: "Schengen", flag: "🇪🇺" },
  { key: "uk",       label: "UK",       flag: "🇬🇧" },
  { key: "us",       label: "US B1/B2", flag: "🇺🇸" },
  { key: "canada",   label: "Canada",   flag: "🇨🇦" },
  { key: "australia",label: "Australia",flag: "🇦🇺" },
];

const BADGE = {
  required:  { label: "Required",      cls: "bg-red-50 text-red-600 border-red-200" },
  usually:   { label: "Usually needed", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  sometimes: { label: "Sometimes",      cls: "bg-border/50 text-subtle border-border" },
};

// Nationality → most-relevant default visa
function defaultVisa(nationality: string): string {
  const n = nationality.toLowerCase();
  if (n === "british" || n === "uk") return "uk";
  if (n === "american" || n === "us") return "schengen";
  if (n === "australian") return "schengen";
  if (n === "canadian") return "schengen";
  return "schengen";
}

export default function ChecklistPage() {
  const [selected, setSelected] = useState("schengen");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [nationality, setNationality] = useState("");

  useEffect(() => {
    const nat = sessionStorage.getItem("voyager_nationality");
    if (nat) {
      setNationality(nat);
      setSelected(defaultVisa(nat));
    }
  }, []);

  const checklist = CHECKLISTS[selected];
  const total = checklist.sections.reduce((s, sec) => s + sec.items.length, 0);
  const done = checked.size;

  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const resetChecks = () => setChecked(new Set());

  return (
    <main className="min-h-screen bg-void">
      <PageNav light />

      <div className="max-w-3xl mx-auto px-6 py-10 md:px-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-lg">✓</div>
            <h1 className="text-3xl font-bold text-primary font-display">Document Checklist</h1>
          </div>
          <p className="text-sm text-secondary leading-relaxed">
            {nationality
              ? `Showing recommended documents for ${nationality} passport holders. Select your visa type below.`
              : "Select your visa type below. Tick off documents as you gather them."}
          </p>
        </div>

        {/* Visa selector */}
        <div className="flex flex-wrap gap-2 mb-8">
          {VISA_OPTIONS.map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => { setSelected(v.key); resetChecks(); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-mono font-medium transition-all ${
                selected === v.key
                  ? "bg-accent border-accent text-white shadow-sm"
                  : "border-border bg-surface text-secondary hover:border-accent/40 hover:text-primary"
              }`}
            >
              <span>{v.flag}</span>
              <span>{v.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {/* Visa info bar */}
            <div className="bg-surface border border-border rounded-2xl p-5 mb-6 shadow-card overflow-hidden relative">
              {/* Accent left bar */}
              <div className="absolute left-0 inset-y-0 w-1 bg-accent rounded-l-2xl" />
              <div className="flex items-start justify-between gap-4 pl-4">
                <div>
                  <p className="font-display font-bold text-primary text-lg leading-tight mb-2">{checklist.name}</p>
                  <div className="flex flex-wrap gap-5">
                    <Stat label="Processing" value={checklist.processingTime} />
                    <Stat label="Fee" value={checklist.fee} />
                    <Stat label="Validity" value={checklist.validity} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-3xl font-bold text-accent font-display leading-none">{done}</p>
                  <p className="text-[10px] font-mono text-muted mt-0.5">of {total} ready</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-2 bg-border rounded-full overflow-hidden ml-4">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
              {done === total && total > 0 && (
                <p className="text-[10px] font-mono text-accent ml-4 mt-1.5">✓ All documents accounted for</p>
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-2 mb-6">
              {Object.entries(BADGE).map(([, v]) => (
                <span key={v.label} className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${v.cls}`}>
                  {v.label}
                </span>
              ))}
            </div>

            {/* Sections */}
            <div className="space-y-8">
              {checklist.sections.map((section, si) => (
                <div key={si}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-border" />
                    <p className="text-[10px] font-mono text-subtle uppercase tracking-[0.2em] px-2">
                      {section.title}
                    </p>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  <div className="space-y-2">
                    {section.items.map((item, ii) => {
                      const id = `${selected}-${si}-${ii}`;
                      const isDone = checked.has(id);
                      const badge = BADGE[item.required];
                      return (
                        <motion.button
                          key={id}
                          type="button"
                          onClick={() => toggle(id)}
                          whileTap={{ scale: 0.99 }}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                            isDone
                              ? "bg-accent/[0.06] border-accent/30"
                              : "bg-surface border-border hover:border-muted shadow-card"
                          }`}
                        >
                          {/* Checkbox */}
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                            isDone ? "bg-accent border-accent" : "border-border"
                          }`}>
                            {isDone && (
                              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                                <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2 flex-wrap">
                              <p className={`text-sm font-medium leading-snug ${isDone ? "line-through text-muted" : "text-primary"}`}>
                                {item.item}
                              </p>
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </div>
                            {item.note && (
                              <p className="text-[11px] text-muted font-mono mt-1 leading-relaxed">{item.note}</p>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="mt-10 p-6 bg-[#1e4d3b] rounded-2xl overflow-hidden relative">
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }} />
              <div className="relative">
                <p className="text-base font-display font-bold text-white mb-1">Missing a document?</p>
                <p className="text-xs text-white/60 mb-4 leading-relaxed">
                  Voyager generates cover letters, flight itineraries, and travel plans — all accepted as supporting documents.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/cover-letter"
                    className="text-xs font-mono px-4 py-2 rounded-full bg-white text-[#1e4d3b] font-semibold hover:bg-white/90 transition-all">
                    Write cover letter →
                  </Link>
                  <Link href="/flight-itinerary"
                    className="text-xs font-mono px-4 py-2 rounded-full border border-white/25 text-white/80 hover:border-white/50 hover:text-white transition-all">
                    Flight itinerary →
                  </Link>
                  <Link href="/travel-plan"
                    className="text-xs font-mono px-4 py-2 rounded-full border border-white/25 text-white/80 hover:border-white/50 hover:text-white transition-all">
                    Travel plan →
                  </Link>
                </div>
              </div>
            </div>

            <p className="text-[10px] font-mono text-muted text-center mt-6 leading-relaxed">
              Requirements vary by nationality, consulate, and individual case.
              Always verify with the official embassy website before applying.
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-mono text-muted uppercase tracking-wider">{label}</p>
      <p className="text-xs font-medium text-primary mt-0.5">{value}</p>
    </div>
  );
}
