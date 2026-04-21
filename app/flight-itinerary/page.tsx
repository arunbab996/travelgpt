"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import PageNav from "@/components/ui/PageNav";

const AIRLINES = [
  "Emirates", "British Airways", "Air France", "KLM", "Lufthansa",
  "Turkish Airlines", "Qatar Airways", "Singapore Airlines", "Etihad Airways",
  "Swiss International Air Lines", "United Airlines", "American Airlines",
  "Delta Air Lines", "Air Canada", "Qantas", "Ryanair", "easyJet",
  "Wizz Air", "Iberia", "Finnair", "SAS", "Norwegian", "TAP Air Portugal",
  "Air India", "IndiGo", "Thai Airways", "Cathay Pacific", "Japan Airlines",
  "ANA", "Korean Air", "Other",
];

const AIRLINE_IATA: Record<string, string> = {
  "British Airways": "BA", "Emirates": "EK", "Air France": "AF",
  "KLM": "KL", "Lufthansa": "LH", "Turkish Airlines": "TK",
  "Qatar Airways": "QR", "Singapore Airlines": "SQ", "Swiss International Air Lines": "LX",
  "United Airlines": "UA", "American Airlines": "AA", "Delta Air Lines": "DL",
  "Air Canada": "AC", "Qantas": "QF", "Ryanair": "FR", "easyJet": "U2",
  "Wizz Air": "W6", "Iberia": "IB", "Finnair": "AY", "SAS": "SK",
  "Norwegian": "DY", "TAP Air Portugal": "TP", "Etihad Airways": "EY",
  "Air India": "AI", "IndiGo": "6E", "Thai Airways": "TG",
  "Cathay Pacific": "CX", "Japan Airlines": "JL", "ANA": "NH", "Korean Air": "KE",
};

function getLogoUrl(airline: string): string | null {
  const iata = AIRLINE_IATA[airline];
  return iata ? `https://images.kiwi.com/airlines/64/${iata}.png` : null;
}

function generateRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `VGR${new Date().getFullYear().toString().slice(2)}-${code}`;
}

function generateFlightNum(airline: string): string {
  const iata = AIRLINE_IATA[airline] || "VX";
  return `${iata}${Math.floor(Math.random() * 8000) + 1000}`;
}

interface FlightLeg {
  origin: string;
  destination: string;
  date: string;
  airline: string;
  flightNumber: string;
  departTime: string;
  arriveTime: string;
  class: string;
}

interface FormData {
  passengerName: string;
  passportNumber: string;
  nationality: string;
  dateOfBirth: string;
  outbound: FlightLeg;
  returnFlight: FlightLeg;
  hasReturn: boolean;
}

const emptyLeg = (): FlightLeg => ({
  origin: "", destination: "", date: "", airline: "Emirates",
  flightNumber: "", departTime: "", arriveTime: "", class: "Economy",
});

export default function FlightItineraryPage() {
  const printRef = useRef<HTMLDivElement>(null);
  const [bookingRef, setBookingRef] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [form, setForm] = useState<FormData>({
    passengerName: "", passportNumber: "", nationality: "", dateOfBirth: "",
    outbound: emptyLeg(), returnFlight: emptyLeg(), hasReturn: true,
  });

  useEffect(() => {
    setBookingRef(generateRef());
    setIsClient(true);
    const nat = sessionStorage.getItem("voyager_nationality");
    if (nat) setForm((p) => ({ ...p, nationality: nat }));
  }, []);

  const update = (field: keyof FormData, value: string | boolean) =>
    setForm((p) => ({ ...p, [field]: value }));

  const updateLeg = (leg: "outbound" | "returnFlight", field: keyof FlightLeg, value: string) =>
    setForm((p) => {
      const updated = { ...p[leg], [field]: value };
      if (field === "airline" && !p[leg].flightNumber) updated.flightNumber = generateFlightNum(value);
      return { ...p, [leg]: updated };
    });

  const isReady = form.passengerName && form.outbound.origin && form.outbound.destination &&
    form.outbound.date && form.outbound.departTime;

  const issueDate = isClient
    ? new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";

  return (
    <main className="min-h-screen bg-void">
      <PageNav light />

      <div className="max-w-6xl mx-auto px-6 py-10 md:px-10 flex flex-col lg:flex-row gap-10">

        {/* ── Form ── */}
        <div className="lg:w-[44%] shrink-0 space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary">Flight Itinerary</h1>
            <p className="text-sm text-secondary mt-2 leading-relaxed">
              Fill in your travel details. A professional document appears on the right — ready to print and submit.
            </p>
          </div>

          <Section title="Passenger Details">
            <Field label="Full name (as on passport)" required>
              <input type="text" placeholder="e.g. SMITH, JOHN EDWARD"
                value={form.passengerName}
                onChange={(e) => update("passengerName", e.target.value.toUpperCase())}
                className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Passport number">
                <input type="text" placeholder="e.g. GB1234567"
                  value={form.passportNumber}
                  onChange={(e) => update("passportNumber", e.target.value.toUpperCase())}
                  className={inputCls} />
              </Field>
              <Field label="Nationality">
                <input type="text" placeholder="e.g. British"
                  value={form.nationality}
                  onChange={(e) => update("nationality", e.target.value)}
                  className={inputCls} />
              </Field>
            </div>
          </Section>

          <Section title="Outbound Flight ✈">
            <div className="grid grid-cols-2 gap-4">
              <Field label="From (city or airport)" required>
                <input type="text" placeholder="e.g. London Heathrow"
                  value={form.outbound.origin}
                  onChange={(e) => updateLeg("outbound", "origin", e.target.value)} className={inputCls} />
              </Field>
              <Field label="To (city or airport)" required>
                <input type="text" placeholder="e.g. Paris CDG"
                  value={form.outbound.destination}
                  onChange={(e) => updateLeg("outbound", "destination", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Date" required>
                <input type="date" value={form.outbound.date}
                  onChange={(e) => updateLeg("outbound", "date", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
              <Field label="Airline">
                <select value={form.outbound.airline}
                  onChange={(e) => updateLeg("outbound", "airline", e.target.value)} className={inputCls}>
                  {AIRLINES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Flight no.">
                <input type="text" placeholder="e.g. BA302" value={form.outbound.flightNumber}
                  onChange={(e) => updateLeg("outbound", "flightNumber", e.target.value.toUpperCase())} className={inputCls} />
              </Field>
              <Field label="Departs" required>
                <input type="time" value={form.outbound.departTime}
                  onChange={(e) => updateLeg("outbound", "departTime", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
              <Field label="Arrives">
                <input type="time" value={form.outbound.arriveTime}
                  onChange={(e) => updateLeg("outbound", "arriveTime", e.target.value)}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
            </div>
            <Field label="Class">
              <div className="flex gap-2">
                {["Economy", "Business", "First"].map((c) => (
                  <button key={c} type="button"
                    onClick={() => updateLeg("outbound", "class", c)}
                    className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-all ${
                      form.outbound.class === c
                        ? "bg-accent border-accent text-white"
                        : "border-border text-secondary hover:border-muted bg-surface"
                    }`}>{c}</button>
                ))}
              </div>
            </Field>
          </Section>

          {/* Return toggle */}
          <div className="flex items-center gap-3">
            <button type="button"
              onClick={() => update("hasReturn", !form.hasReturn)}
              className={`w-10 h-5 rounded-full transition-colors ${form.hasReturn ? "bg-accent" : "bg-border"}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform mx-0.5 ${form.hasReturn ? "translate-x-5" : "translate-x-0"}`} />
            </button>
            <span className="text-sm text-secondary font-mono">Include return flight</span>
          </div>

          {form.hasReturn && (
            <Section title="Return Flight ✈">
              <div className="grid grid-cols-2 gap-4">
                <Field label="From" required>
                  <input type="text" placeholder={form.outbound.destination || "e.g. Paris CDG"}
                    value={form.returnFlight.origin}
                    onChange={(e) => updateLeg("returnFlight", "origin", e.target.value)} className={inputCls} />
                </Field>
                <Field label="To" required>
                  <input type="text" placeholder={form.outbound.origin || "e.g. London Heathrow"}
                    value={form.returnFlight.destination}
                    onChange={(e) => updateLeg("returnFlight", "destination", e.target.value)} className={inputCls} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Date" required>
                  <input type="date" value={form.returnFlight.date}
                    onChange={(e) => updateLeg("returnFlight", "date", e.target.value)}
                    className={`${inputCls} [color-scheme:light]`} />
                </Field>
                <Field label="Airline">
                  <select value={form.returnFlight.airline}
                    onChange={(e) => updateLeg("returnFlight", "airline", e.target.value)} className={inputCls}>
                    {AIRLINES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Flight no.">
                  <input type="text" placeholder="auto" value={form.returnFlight.flightNumber}
                    onChange={(e) => updateLeg("returnFlight", "flightNumber", e.target.value.toUpperCase())} className={inputCls} />
                </Field>
                <Field label="Departs">
                  <input type="time" value={form.returnFlight.departTime}
                    onChange={(e) => updateLeg("returnFlight", "departTime", e.target.value)}
                    className={`${inputCls} [color-scheme:light]`} />
                </Field>
                <Field label="Arrives">
                  <input type="time" value={form.returnFlight.arriveTime}
                    onChange={(e) => updateLeg("returnFlight", "arriveTime", e.target.value)}
                    className={`${inputCls} [color-scheme:light]`} />
                </Field>
              </div>
              <Field label="Class">
                <div className="flex gap-2">
                  {["Economy", "Business", "First"].map((c) => (
                    <button key={c} type="button"
                      onClick={() => updateLeg("returnFlight", "class", c)}
                      className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-all ${
                        form.returnFlight.class === c
                          ? "bg-accent border-accent text-white"
                          : "border-border text-secondary hover:border-muted bg-surface"
                      }`}>{c}</button>
                  ))}
                </div>
              </Field>
            </Section>
          )}

          <button type="button" onClick={() => window.print()} disabled={!isReady}
            className="w-full bg-accent text-white font-mono text-sm font-bold py-4 rounded-full hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm">
            Print / Save as PDF
          </button>
          <p className="text-[10px] font-mono text-muted text-center leading-relaxed">
            Use your browser&apos;s Print → Save as PDF. Formatted for A4.
          </p>
        </div>

        {/* ── Live Document Preview ── */}
        <div className="flex-1">
          <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-4">Live preview</p>

          <div ref={printRef} id="print-document"
            className="bg-white border border-border rounded-2xl overflow-hidden shadow-card-hover print:shadow-none print:rounded-none print:border-none"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}>

            {/* Document header */}
            <div className="bg-[#1e4d3b] px-8 py-7 print:px-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[#4ade80]/60 text-[8px] font-mono tracking-[0.25em] uppercase mb-2">
                    Voyager Travel Documents
                  </p>
                  <h2 className="text-white font-serif font-bold text-2xl tracking-tight leading-none mb-1">
                    Flight Itinerary
                  </h2>
                  <p className="text-white/60 text-[10px] font-mono">For Visa Application Purposes Only</p>
                </div>
                <div className="text-right">
                  <p className="text-white/50 text-[8px] font-mono uppercase tracking-widest mb-1">Booking Reference</p>
                  <p className="text-white font-mono font-bold text-lg tracking-[0.12em]">{bookingRef}</p>
                  <p className="text-white/50 text-[9px] font-mono mt-1.5">Issued {issueDate}</p>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-5 print:p-10">

              {/* Passenger card */}
              <div className="border border-border rounded-xl overflow-hidden">
                <div className="bg-[#f5f0e8] px-5 py-2.5 border-b border-border/60">
                  <p className="text-[8px] font-mono text-muted uppercase tracking-[0.22em]">Passenger</p>
                </div>
                <div className="px-5 py-4 grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">Full Name</p>
                    <p className="text-base font-bold text-primary tracking-wide">
                      {form.passengerName || <span className="text-muted font-normal italic text-sm">Fill in name above</span>}
                    </p>
                  </div>
                  {form.nationality && (
                    <div>
                      <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">Nationality</p>
                      <p className="text-sm font-medium text-primary">{form.nationality}</p>
                    </div>
                  )}
                  {form.passportNumber && (
                    <div>
                      <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">Passport No.</p>
                      <p className="text-sm font-medium text-primary font-mono">{form.passportNumber}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Flight blocks */}
              {form.outbound.origin && (
                <FlightBlock leg={form.outbound} label="Outbound Flight" index={1} />
              )}
              {form.hasReturn && form.returnFlight.origin && (
                <FlightBlock leg={form.returnFlight} label="Return Flight" index={2} />
              )}

              {!form.outbound.origin && (
                <div className="py-16 text-center">
                  <p className="text-4xl mb-3">✈</p>
                  <p className="text-sm text-muted font-mono">Fill in the form to generate your document</p>
                </div>
              )}

              {/* Barcode strip */}
              {bookingRef && (
                <div className="border border-border/60 rounded-xl overflow-hidden">
                  <div className="bg-[#f5f0e8] px-5 py-3 flex items-center gap-4">
                    <svg width="160" height="28" viewBox="0 0 160 28" className="shrink-0">
                      {Array.from({ length: 52 }, (_, i) => {
                        const w = (i % 7 === 0 || i % 11 === 0) ? 3 : (i % 3 === 0) ? 2 : 1;
                        const x = i * 3;
                        return <rect key={i} x={x} y="0" width={w} height="28" fill="#1e4d3b" opacity={0.7 + (i % 4) * 0.075} />;
                      })}
                    </svg>
                    <div>
                      <p className="text-[8px] font-mono text-muted uppercase tracking-wider">Reference Code</p>
                      <p className="text-sm font-mono font-bold text-primary tracking-widest">{bookingRef}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="border-t border-border/40 pt-4">
                <p className="text-[8px] font-mono text-muted leading-relaxed">
                  <span className="font-bold text-secondary uppercase tracking-wider">Important Notice: </span>
                  This document is a provisional flight itinerary prepared solely for visa application purposes.
                  It does not constitute a confirmed airline ticket or reservation.
                  The applicant is advised to purchase confirmed tickets only after visa approval.
                  Generated via Voyager Travel Documents (voyager.app).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #print-document, #print-document * { visibility: visible; }
          #print-document {
            position: fixed; top: 0; left: 0;
            width: 100%; margin: 0;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </main>
  );
}

/* ── Helpers ── */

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

function fmt12h(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hour = parseInt(h);
  return `${hour > 12 ? hour - 12 : hour || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
}

function FlightBlock({ leg, label, index }: { leg: FlightLeg; label: string; index: number }) {
  const logoUrl = getLogoUrl(leg.airline);
  const [logoErr, setLogoErr] = useState(false);
  const iata = AIRLINE_IATA[leg.airline] || "";

  const classStyle = {
    Economy: { bg: "bg-[#f5f0e8]", text: "text-[#6b5c50]" },
    Business: { bg: "bg-amber-50", text: "text-amber-700" },
    First:    { bg: "bg-purple-50", text: "text-purple-700" },
  }[leg.class] || { bg: "bg-[#f5f0e8]", text: "text-[#6b5c50]" };

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      {/* Flight header: airline identity */}
      <div className="bg-[#f5f0e8] border-b border-border/60 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Airline logo */}
          {logoUrl && !logoErr ? (
            <img
              src={logoUrl}
              alt={leg.airline}
              width={36}
              height={36}
              className="object-contain rounded"
              onError={() => setLogoErr(true)}
            />
          ) : (
            <div className="w-9 h-9 rounded bg-[#1e4d3b]/10 flex items-center justify-center text-[10px] font-mono font-bold text-[#1e4d3b]">
              {iata || leg.airline.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-primary leading-tight">{leg.airline}</p>
            {leg.flightNumber && (
              <p className="text-[9px] font-mono text-muted">{leg.flightNumber}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-mono px-2.5 py-1 rounded-full ${classStyle.bg} ${classStyle.text}`}>
            {leg.class}
          </span>
          <span className="text-[9px] font-mono text-muted bg-white border border-border px-2 py-1 rounded-full">
            {label}
          </span>
        </div>
      </div>

      {/* Route display */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-2 mb-5">
          {/* Origin */}
          <div className="flex-1 min-w-0">
            <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">From</p>
            <p className="text-base font-bold text-primary leading-tight font-display break-words">
              {leg.origin || <span className="text-muted font-normal">Origin</span>}
            </p>
          </div>

          {/* Arrow / route line */}
          <div className="flex flex-col items-center gap-1.5 px-1 shrink-0">
            <div className="flex items-center gap-1">
              <div className="w-8 h-px bg-border" />
              <svg width="16" height="10" viewBox="0 0 16 10" fill="none" className="text-[#1e4d3b]">
                <path d="M0 5h12M9 1l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div className="w-4 h-px bg-border" />
            </div>
            {leg.date && (
              <p className="text-[7px] font-mono text-muted whitespace-nowrap">
                {new Date(leg.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            )}
          </div>

          {/* Destination */}
          <div className="flex-1 min-w-0 text-right">
            <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">To</p>
            <p className="text-base font-bold text-primary leading-tight font-display break-words">
              {leg.destination || <span className="text-muted font-normal">Destination</span>}
            </p>
          </div>
        </div>

        {/* Times grid */}
        <div className="grid grid-cols-2 gap-3 border-t border-border/40 pt-4">
          {leg.departTime && (
            <div>
              <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">Departure</p>
              <p className="text-lg font-bold text-primary font-mono">{fmt12h(leg.departTime)}</p>
            </div>
          )}
          {leg.arriveTime && (
            <div className="text-right">
              <p className="text-[8px] font-mono text-muted uppercase tracking-wider mb-1">Arrival</p>
              <p className="text-lg font-bold text-primary font-mono">{fmt12h(leg.arriveTime)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:border-accent transition-colors";
