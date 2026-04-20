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

function generateRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const date = new Date().getFullYear().toString().slice(2);
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `VGR${date}-${code}`;
}

function generateFlightNum(airline: string): string {
  const codes: Record<string, string> = {
    "British Airways": "BA", "Emirates": "EK", "Air France": "AF",
    "KLM": "KL", "Lufthansa": "LH", "Turkish Airlines": "TK",
    "Qatar Airways": "QR", "Singapore Airlines": "SQ", "Swiss International Air Lines": "LX",
    "United Airlines": "UA", "American Airlines": "AA", "Delta Air Lines": "DL",
    "Air Canada": "AC", "Qantas": "QF", "Ryanair": "FR", "easyJet": "U2",
    "Iberia": "IB", "Finnair": "AY", "TAP Air Portugal": "TP",
    "Etihad Airways": "EY", "Air India": "AI", "Thai Airways": "TG",
    "Cathay Pacific": "CX", "Japan Airlines": "JL", "ANA": "NH", "Korean Air": "KE",
  };
  const prefix = codes[airline] || "VX";
  const num = Math.floor(Math.random() * 8000) + 1000;
  return `${prefix}${num}`;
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
    passengerName: "",
    passportNumber: "",
    nationality: "",
    dateOfBirth: "",
    outbound: emptyLeg(),
    returnFlight: emptyLeg(),
    hasReturn: true,
  });

  useEffect(() => {
    setBookingRef(generateRef());
    setIsClient(true);
    // Pre-fill nationality from landing page
    const nat = sessionStorage.getItem("voyager_nationality");
    if (nat) setForm((p) => ({ ...p, nationality: nat }));
  }, []);

  const update = (field: keyof FormData, value: string | boolean) =>
    setForm((p) => ({ ...p, [field]: value }));

  const updateLeg = (leg: "outbound" | "returnFlight", field: keyof FlightLeg, value: string) => {
    setForm((p) => {
      const updated = { ...p[leg], [field]: value };
      if (field === "airline" && !p[leg].flightNumber) {
        updated.flightNumber = generateFlightNum(value);
      }
      return { ...p, [leg]: updated };
    });
  };

  const handlePrint = () => window.print();

  const isReady =
    form.passengerName &&
    form.outbound.origin &&
    form.outbound.destination &&
    form.outbound.date &&
    form.outbound.departTime;

  const issueDate = isClient
    ? new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";

  return (
    <main className="min-h-screen bg-void">
      <PageNav light />

      <div className="max-w-6xl mx-auto px-6 py-10 md:px-10 flex flex-col lg:flex-row gap-10">

        {/* ── Left: Form ── */}
        <div className="lg:w-[44%] shrink-0 space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary">Flight Itinerary</h1>
            <p className="text-sm text-secondary mt-2 leading-relaxed">
              Fill in your travel details. A professional document will appear on the right — ready to print and submit with your visa application.
            </p>
          </div>

          {/* Passenger details */}
          <Section title="Passenger Details">
            <Field label="Full name (as on passport)" required>
              <input
                type="text"
                placeholder="e.g. SMITH, JOHN EDWARD"
                value={form.passengerName}
                onChange={(e) => update("passengerName", e.target.value.toUpperCase())}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Passport number">
                <input
                  type="text"
                  placeholder="e.g. GB1234567"
                  value={form.passportNumber}
                  onChange={(e) => update("passportNumber", e.target.value.toUpperCase())}
                  className={inputCls}
                />
              </Field>
              <Field label="Nationality">
                <input
                  type="text"
                  placeholder="e.g. British"
                  value={form.nationality}
                  onChange={(e) => update("nationality", e.target.value)}
                  className={inputCls}
                />
              </Field>
            </div>
          </Section>

          {/* Outbound flight */}
          <Section title="Outbound Flight ✈">
            <div className="grid grid-cols-2 gap-4">
              <Field label="From (city or airport)" required>
                <input type="text" placeholder="e.g. London Heathrow" value={form.outbound.origin}
                  onChange={(e) => updateLeg("outbound", "origin", e.target.value)} className={inputCls} />
              </Field>
              <Field label="To (city or airport)" required>
                <input type="text" placeholder="e.g. Paris CDG" value={form.outbound.destination}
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
                    }`}>
                    {c}
                  </button>
                ))}
              </div>
            </Field>
          </Section>

          {/* Return toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => update("hasReturn", !form.hasReturn)}
              className={`w-10 h-5 rounded-full transition-colors ${form.hasReturn ? "bg-accent" : "bg-border"}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform mx-0.5 ${form.hasReturn ? "translate-x-5" : "translate-x-0"}`} />
            </button>
            <span className="text-sm text-secondary font-mono">Include return flight</span>
          </div>

          {/* Return flight */}
          {form.hasReturn && (
            <Section title="Return Flight ✈">
              <div className="grid grid-cols-2 gap-4">
                <Field label="From (city or airport)" required>
                  <input type="text" placeholder={form.outbound.destination || "e.g. Paris CDG"}
                    value={form.returnFlight.origin}
                    onChange={(e) => updateLeg("returnFlight", "origin", e.target.value)} className={inputCls} />
                </Field>
                <Field label="To (city or airport)" required>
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
                      }`}>
                      {c}
                    </button>
                  ))}
                </div>
              </Field>
            </Section>
          )}

          <button
            type="button"
            onClick={handlePrint}
            disabled={!isReady}
            className="w-full bg-accent text-white font-mono text-sm font-bold py-4 rounded-full hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            Print / Save as PDF
          </button>

          <p className="text-[10px] font-mono text-muted text-center leading-relaxed">
            Use your browser&apos;s Print → Save as PDF. The document is formatted for A4.
          </p>
        </div>

        {/* ── Right: Live document preview ── */}
        <div className="flex-1">
          <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-4">Live preview</p>

          {/* Document */}
          <div
            ref={printRef}
            id="print-document"
            className="bg-white border border-border rounded-2xl overflow-hidden shadow-card-hover print:shadow-none print:rounded-none print:border-none"
          >
            {/* Header band */}
            <div className="bg-[#1e4d3b] px-8 py-6 flex items-center justify-between print:px-10">
              <div>
                <p className="text-white/60 text-[9px] font-mono tracking-[0.2em] uppercase mb-1">
                  Voyager Travel Documents
                </p>
                <h2 className="text-white font-bold text-xl tracking-tight">
                  Flight Itinerary
                </h2>
                <p className="text-white/70 text-[11px] font-mono mt-1">
                  For Visa Application Purposes
                </p>
              </div>
              <div className="text-right">
                <p className="text-white/60 text-[9px] font-mono uppercase tracking-wider">Booking Ref</p>
                <p className="text-white font-mono font-bold text-base mt-0.5 tracking-wider">
                  {bookingRef}
                </p>
                <p className="text-white/60 text-[9px] font-mono mt-1">Issued: {issueDate}</p>
              </div>
            </div>

            <div className="p-8 space-y-6 print:p-10">

              {/* Passenger */}
              <div className="border border-border/60 rounded-xl p-5 bg-[#faf7f1]">
                <p className="text-[9px] font-mono text-muted uppercase tracking-[0.2em] mb-3">
                  Passenger Details
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <Detail label="Full Name" value={form.passengerName || "Fill in name above"} large />
                  {form.passportNumber && <Detail label="Passport No." value={form.passportNumber} />}
                  {form.nationality && <Detail label="Nationality" value={form.nationality} />}
                </div>
              </div>

              {/* Outbound */}
              {form.outbound.origin && (
                <FlightBlock
                  leg={form.outbound}
                  label="Outbound Flight"
                />
              )}

              {/* Return */}
              {form.hasReturn && form.returnFlight.origin && (
                <FlightBlock
                  leg={form.returnFlight}
                  label="Return Flight"
                />
              )}

              {!form.outbound.origin && (
                <div className="py-12 text-center">
                  <p className="text-3xl mb-3">✈️</p>
                  <p className="text-sm text-muted font-mono">
                    Fill in the form to generate your document
                  </p>
                </div>
              )}

              {/* Disclaimer */}
              <div className="border-t border-border/50 pt-5 mt-4">
                <p className="text-[9px] font-mono text-muted leading-relaxed">
                  <span className="font-semibold text-secondary">IMPORTANT NOTICE:</span>{" "}
                  This document is a provisional flight itinerary prepared for visa application purposes.
                  It does not constitute a confirmed airline ticket or reservation.
                  The applicant is advised to purchase confirmed tickets only after visa approval.
                  This document has been generated via Voyager Travel Documents.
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
            position: fixed;
            top: 0; left: 0;
            width: 100%;
            margin: 0;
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

function Detail({ label, value, large }: { label: string; value: string; large?: boolean }) {
  return (
    <div>
      <p className="text-[9px] font-mono text-muted uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-primary font-semibold ${large ? "text-base" : "text-sm"}`}>{value}</p>
    </div>
  );
}

function FlightBlock({ leg, label }: { leg: FlightLeg; label: string }) {
  const fmt = (t: string) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hour = parseInt(h);
    return `${hour > 12 ? hour - 12 : hour || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
  };

  return (
    <div className="border border-border/60 rounded-xl overflow-hidden">
      <div className="bg-[#f5f0e8] px-5 py-2.5 flex items-center justify-between">
        <p className="text-[9px] font-mono text-muted uppercase tracking-[0.18em]">{label}</p>
        <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${
          leg.class === "Business" ? "bg-amber-100 text-amber-700" :
          leg.class === "First"    ? "bg-purple-100 text-purple-700" :
          "bg-border text-subtle"
        }`}>{leg.class}</span>
      </div>
      <div className="px-5 py-4">
        {/* Route */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1">
            <p className="text-lg font-bold text-primary leading-tight">{leg.origin || "Origin"}</p>
          </div>
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <div className="flex items-center gap-1">
              <div className="w-8 h-px bg-border" />
              <span className="text-xs text-muted">✈</span>
              <div className="w-8 h-px bg-border" />
            </div>
          </div>
          <div className="flex-1 text-right">
            <p className="text-lg font-bold text-primary leading-tight">{leg.destination || "Destination"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[9px] font-mono text-muted uppercase tracking-wider mb-1">Date</p>
            <p className="text-primary font-medium text-sm">
              {leg.date ? new Date(leg.date + "T12:00:00").toLocaleDateString("en-GB", {
                weekday: "short", day: "numeric", month: "long", year: "numeric"
              }) : "—"}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-mono text-muted uppercase tracking-wider mb-1">Airline & Flight</p>
            <p className="text-primary font-medium text-sm">
              {leg.airline}{leg.flightNumber ? ` · ${leg.flightNumber}` : ""}
            </p>
          </div>
          {leg.departTime && (
            <div>
              <p className="text-[9px] font-mono text-muted uppercase tracking-wider mb-1">Departure</p>
              <p className="text-primary font-semibold">{fmt(leg.departTime)}</p>
            </div>
          )}
          {leg.arriveTime && (
            <div>
              <p className="text-[9px] font-mono text-muted uppercase tracking-wider mb-1">Arrival</p>
              <p className="text-primary font-semibold">{fmt(leg.arriveTime)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none focus:border-accent transition-colors";
