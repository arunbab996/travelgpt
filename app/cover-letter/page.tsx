"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageNav from "@/components/ui/PageNav";

const VISA_TYPES = [
  { value: "Schengen (Short-Stay)", label: "Schengen (Short-Stay)", countries: "France, Germany, Italy, Spain, Netherlands, etc." },
  { value: "UK Standard Visitor", label: "UK Standard Visitor", countries: "United Kingdom" },
  { value: "US B1/B2 Tourist", label: "US B1/B2 Tourist / Business", countries: "United States" },
  { value: "Canada Tourist (TRV)", label: "Canada Tourist (TRV)", countries: "Canada" },
  { value: "Australia Tourist (subclass 600)", label: "Australia Tourist (subclass 600)", countries: "Australia" },
  { value: "UAE Tourist", label: "UAE Tourist", countries: "United Arab Emirates" },
  { value: "New Zealand Visitor", label: "New Zealand Visitor", countries: "New Zealand" },
  { value: "Japan Tourist", label: "Japan Tourist", countries: "Japan" },
  { value: "South Korea Tourist", label: "South Korea Tourist", countries: "South Korea" },
  { value: "Other", label: "Other (specify in notes)", countries: "" },
];

const PURPOSES = [
  { value: "Tourism / Holiday", emoji: "🏖️" },
  { value: "Business meetings", emoji: "💼" },
  { value: "Visiting family / friends", emoji: "👨‍👩‍👧" },
  { value: "Medical treatment", emoji: "🏥" },
  { value: "Conference / Event", emoji: "🎤" },
  { value: "Study / Research", emoji: "📚" },
];

interface FormDetails {
  fullName: string;
  nationality: string;
  occupation: string;
  employer: string;
  dateOfBirth: string;
  passportNumber: string;
  visaType: string;
  destinationCountry: string;
  purpose: string;
  travelFrom: string;
  travelTo: string;
  accommodation: string;
  financialInfo: string;
  tiesHome: string;
  sponsor: string;
  additionalNotes: string;
}

const empty: FormDetails = {
  fullName: "", nationality: "", occupation: "", employer: "",
  dateOfBirth: "", passportNumber: "", visaType: "Schengen (Short-Stay)",
  destinationCountry: "", purpose: "Tourism / Holiday",
  travelFrom: "", travelTo: "", accommodation: "",
  financialInfo: "", tiesHome: "", sponsor: "", additionalNotes: "",
};

export default function CoverLetterPage() {
  const [form, setForm] = useState<FormDetails>(empty);
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);

  // Pre-fill nationality from landing page selection
  useEffect(() => {
    const nat = sessionStorage.getItem("voyager_nationality");
    if (nat) setForm((p) => ({ ...p, nationality: nat }));
  }, []);

  const update = (field: keyof FormDetails, value: string) =>
    setForm((p) => ({ ...p, [field]: value }));

  const duration =
    form.travelFrom && form.travelTo
      ? Math.max(
          1,
          Math.ceil(
            (new Date(form.travelTo).getTime() - new Date(form.travelFrom).getTime()) /
              86400000
          )
        )
      : 0;

  const handleGenerate = async () => {
    if (!form.fullName || !form.visaType || !form.destinationCountry) return;
    setLoading(true);
    setError("");
    setLetter("");
    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ details: { ...form, duration } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setLetter(data.letter);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => window.print();

  const isReady = form.fullName && form.visaType && form.destinationCountry && form.purpose;

  return (
    <main className="min-h-screen bg-void">
      <PageNav light />

      <div className="max-w-6xl mx-auto px-6 py-10 md:px-10 flex flex-col lg:flex-row gap-10">

        {/* ── Left: Form ── */}
        <div className="lg:w-[44%] shrink-0 space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary">Visa Cover Letter</h1>
            <p className="text-sm text-secondary mt-2 leading-relaxed">
              Fill in your details. Voyager writes a professional, personalised cover letter in seconds.
            </p>
          </div>

          {/* Visa type */}
          <Section title="Visa Type">
            <div className="grid grid-cols-1 gap-2">
              {VISA_TYPES.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => {
                    update("visaType", v.value);
                    if (v.countries && v.countries.split(",").length === 1) {
                      update("destinationCountry", v.countries.trim());
                    }
                  }}
                  className={`text-left px-4 py-3 rounded-xl border transition-all ${
                    form.visaType === v.value
                      ? "border-accent bg-accent/[0.06] shadow-card-focus"
                      : "border-border bg-surface hover:border-muted shadow-card"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-primary">{v.label}</p>
                      {v.countries && (
                        <p className="text-[10px] font-mono text-muted mt-0.5">{v.countries}</p>
                      )}
                    </div>
                    {form.visaType === v.value && (
                      <span className="text-accent text-xs">✓</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </Section>

          {/* Applicant details */}
          <Section title="Your Details">
            <Field label="Full name (as on passport)" required>
              <input type="text" placeholder="e.g. John Edward Smith" value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)} className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nationality" required>
                <input type="text" placeholder="e.g. Nigerian" value={form.nationality}
                  onChange={(e) => update("nationality", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Occupation" required>
                <input type="text" placeholder="e.g. Software Engineer" value={form.occupation}
                  onChange={(e) => update("occupation", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Employer / Company">
              <input type="text" placeholder="e.g. Acme Ltd." value={form.employer}
                onChange={(e) => update("employer", e.target.value)} className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Passport number">
                <input type="text" placeholder="e.g. A12345678" value={form.passportNumber}
                  onChange={(e) => update("passportNumber", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Date of birth">
                <input type="date" value={form.dateOfBirth}
                  onChange={(e) => update("dateOfBirth", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
            </div>
          </Section>

          {/* Trip details */}
          <Section title="Trip Details">
            <Field label="Destination country" required>
              <input type="text" placeholder="e.g. France" value={form.destinationCountry}
                onChange={(e) => update("destinationCountry", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Purpose of visit" required>
              <div className="grid grid-cols-2 gap-2">
                {PURPOSES.map((p) => (
                  <button key={p.value} type="button"
                    onClick={() => update("purpose", p.value)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                      form.purpose === p.value
                        ? "border-accent bg-accent/[0.06]"
                        : "border-border bg-surface hover:border-muted"
                    }`}>
                    <span>{p.emoji}</span>
                    <span className="text-xs text-primary">{p.value}</span>
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Departure date">
                <input type="date" value={form.travelFrom}
                  onChange={(e) => update("travelFrom", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
              <Field label="Return date">
                <input type="date" value={form.travelTo}
                  onChange={(e) => update("travelTo", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
            </div>
            {duration > 0 && (
              <p className="text-xs font-mono text-accent">
                {duration} day{duration !== 1 ? "s" : ""} trip
              </p>
            )}
            <Field label="Accommodation (hotel, Airbnb, staying with family…)">
              <input type="text" placeholder="e.g. Holiday Inn Paris, 15–22 June"
                value={form.accommodation}
                onChange={(e) => update("accommodation", e.target.value)} className={inputCls} />
            </Field>
          </Section>

          {/* Supporting details */}
          <Section title="Strengthen Your Letter">
            <Field label="Financial info (savings, monthly salary)">
              <input type="text" placeholder="e.g. £4,000 savings, employed at £3,200/month"
                value={form.financialInfo}
                onChange={(e) => update("financialInfo", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Ties to home country (job, property, family)">
              <textarea placeholder="e.g. Full-time employed at Acme Ltd, own a property in Lagos, two dependents"
                value={form.tiesHome}
                onChange={(e) => update("tiesHome", e.target.value)}
                rows={3}
                className={`${inputCls} resize-none`} />
            </Field>
            <Field label="Sponsor / host in destination (if any)">
              <input type="text" placeholder="e.g. John Smith, brother, residing at 12 Baker St, London"
                value={form.sponsor}
                onChange={(e) => update("sponsor", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Additional notes for the AI">
              <textarea placeholder="e.g. Previously visited UK on a student visa, no overstays. This is my honeymoon."
                value={form.additionalNotes}
                onChange={(e) => update("additionalNotes", e.target.value)}
                rows={3}
                className={`${inputCls} resize-none`} />
            </Field>
          </Section>

          {error && (
            <div className="p-4 border border-red-200 rounded-xl bg-red-50">
              <p className="text-xs text-red-600 font-mono">{error}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={!isReady || loading}
            className="w-full bg-accent text-white font-mono text-sm font-bold py-4 rounded-full hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Writing your letter…
              </>
            ) : (
              "Generate Cover Letter →"
            )}
          </button>
        </div>

        {/* ── Right: Letter output ── */}
        <div className="flex-1">
          <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-4">Generated Letter</p>

          <AnimatePresence mode="wait">
            {!letter && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-border rounded-2xl p-12 text-center min-h-[400px] flex flex-col items-center justify-center gap-4 shadow-card"
              >
                <span className="text-5xl">✉️</span>
                <p className="text-sm font-mono text-muted">
                  Fill in the form and click Generate
                </p>
                <p className="text-xs font-mono text-muted/70 max-w-xs leading-relaxed">
                  Your personalised cover letter will appear here, ready to copy or print.
                </p>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-border rounded-2xl p-12 text-center min-h-[400px] flex flex-col items-center justify-center gap-6 shadow-card"
              >
                <div className="relative w-14 h-14">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-border border-t-accent"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display font-black text-lg text-accent">V</span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-primary">Writing your letter…</p>
                  <p className="text-xs font-mono text-muted mt-1">Tailored to {form.visaType}</p>
                </div>
              </motion.div>
            )}

            {letter && (
              <motion.div
                key="letter"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Action bar */}
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="text-xs font-mono px-4 py-2 rounded-full border border-border bg-surface hover:border-accent/50 text-secondary transition-all"
                  >
                    {copied ? "✓ Copied!" : "Copy text"}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="text-xs font-mono px-4 py-2 rounded-full bg-accent text-white hover:brightness-110 transition-all"
                  >
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="text-xs font-mono px-4 py-2 rounded-full border border-border bg-surface hover:border-muted text-muted transition-all ml-auto"
                  >
                    Regenerate ↻
                  </button>
                </div>

                {/* Letter document */}
                <div
                  ref={letterRef}
                  id="cover-letter-doc"
                  className="bg-white border border-border rounded-2xl shadow-card-hover overflow-hidden"
                >
                  {/* Doc header */}
                  <div className="border-b border-border/50 px-8 py-5 flex items-center justify-between"
                    style={{ background: "linear-gradient(to right, #1e4d3b, #2a6650)" }}>
                    <div>
                      <p className="text-[8px] font-mono text-white/50 uppercase tracking-[0.25em] mb-0.5">Voyager Travel Documents</p>
                      <p className="text-base font-serif font-semibold text-white">Visa Application Cover Letter</p>
                    </div>
                    <span className="text-[10px] font-mono text-white/60">
                      {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                  </div>

                  {/* Applicant metadata strip */}
                  {form.fullName && (
                    <div className="px-8 py-3 border-b border-border/40 bg-[#faf7f1] flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div>
                          <p className="text-[8px] font-mono text-muted uppercase tracking-wider">Applicant</p>
                          <p className="text-xs font-semibold text-primary mt-0.5">{form.fullName}</p>
                        </div>
                        {form.nationality && (
                          <div>
                            <p className="text-[8px] font-mono text-muted uppercase tracking-wider">Nationality</p>
                            <p className="text-xs font-medium text-primary mt-0.5">{form.nationality}</p>
                          </div>
                        )}
                        {form.visaType && (
                          <div>
                            <p className="text-[8px] font-mono text-muted uppercase tracking-wider">Visa Type</p>
                            <p className="text-xs font-medium text-primary mt-0.5">{form.visaType}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Letter body */}
                  <div className="px-8 py-8 print:px-12 print:py-10">
                    <div className="text-[0.88rem] text-primary leading-[1.9] whitespace-pre-wrap font-serif">
                      {letter}
                    </div>
                  </div>

                  {/* Document footer */}
                  <div className="px-8 py-4 border-t border-border/30 bg-[#faf7f1] flex items-center justify-between">
                    <p className="text-[8px] font-mono text-muted">Generated via Voyager Travel Documents</p>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-accent opacity-60" />
                      <div className="w-1 h-1 rounded-full bg-accent opacity-40" />
                      <div className="w-1 h-1 rounded-full bg-accent opacity-20" />
                    </div>
                  </div>
                </div>

                <p className="text-[10px] font-mono text-muted mt-3 text-center">
                  Review the letter before submitting. Edit any details directly in the form and regenerate.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #cover-letter-doc, #cover-letter-doc * { visibility: visible; }
          #cover-letter-doc {
            position: fixed;
            top: 0; left: 0;
            width: 100%;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <p className="text-[10px] font-mono text-muted uppercase tracking-[0.18em]">{title}</p>
      {children}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-mono text-subtle uppercase tracking-wider">
        {label}{required && <span className="text-accent ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:border-accent transition-colors";
