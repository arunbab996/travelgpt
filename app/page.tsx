"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";

const TOP_NATIONALITIES = [
  "Nigerian","Indian","Pakistani","Ghanaian","Bangladeshi","Kenyan","South African",
  "Filipino","Egyptian","Sri Lankan","Brazilian","Chinese","Indonesian","Iranian",
  "Moroccan","Ethiopian","Ugandan","Tanzanian","Cameroonese","Zimbabwean",
  "British","American","Canadian","Australian","French","German","Italian",
  "Spanish","Dutch","Turkish","Algerian","Tunisian","Jordanian","Lebanese",
  "Nepalese","Vietnamese","Thai","Malaysian","Colombian","Mexican",
];

/* ── Animated Globe ── */
function GlobeViz() {
  const gridLines = {
    lats: [-70, -45, -20, 0, 20, 45, 70],
    lons: [0, 30, 60, 90, 120, 150],
  };

  // Flight arcs: [x1,y1, cpx,cpy, x2,y2, color, delay, duration]
  const arcs: [number,number,number,number,number,number,string,number,number][] = [
    [52, 148, 120, 52, 195, 135, "#4ade80", 0, 3.2],   // LHR → JFK
    [210, 162, 200, 108, 130, 88,  "#4ade80", 1.1, 3.6], // DXB → NRT
    [72, 190, 108, 230, 188, 212, "#4ade80", 2.2, 4.0], // GRU → CPT
    [60, 142, 136, 168, 222, 178, "#a8f0c0", 0.6, 5.0], // NYC → SYD (long)
  ];

  return (
    <svg viewBox="0 0 280 280" className="w-full h-full" aria-hidden="true">
      <defs>
        {/* Globe gradient — gives sphere illusion */}
        <radialGradient id="globeGrad" cx="38%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#1a5c3a" stopOpacity="0.55" />
          <stop offset="60%"  stopColor="#0d2e1c" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#060f09" stopOpacity="1" />
        </radialGradient>

        {/* Clip to globe circle */}
        <clipPath id="globeClip">
          <circle cx="140" cy="140" r="118" />
        </clipPath>

        {/* Subtle outer glow */}
        <filter id="outerGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.85  0 0 0 0 0.5  0 0 0 0.6 0" in="blur" result="tinted"/>
          <feMerge><feMergeNode in="tinted"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>

        {/* Path glow */}
        <filter id="pathGlow">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Atmosphere ring */}
      <circle cx="140" cy="140" r="124" fill="none" stroke="#4ade80" strokeWidth="1" opacity="0.08" />
      <circle cx="140" cy="140" r="128" fill="none" stroke="#4ade80" strokeWidth="0.5" opacity="0.04" />

      {/* Globe base */}
      <circle cx="140" cy="140" r="118" fill="url(#globeGrad)" filter="url(#outerGlow)" />

      {/* Grid — clipped to globe */}
      <g clipPath="url(#globeClip)" opacity="0.18">
        {/* Latitude lines */}
        {gridLines.lats.map((lat) => {
          const cy = 140 - (lat / 90) * 118;
          const ry = Math.sqrt(Math.max(0, 118 * 118 - (cy - 140) * (cy - 140)));
          return (
            <ellipse
              key={`lat-${lat}`}
              cx="140" cy={cy}
              rx={ry} ry={Math.abs(ry * 0.28)}
              fill="none"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="0.6"
            />
          );
        })}

        {/* Longitude lines */}
        {gridLines.lons.map((lon) => {
          const angle = (lon / 180) * Math.PI;
          const rx = Math.abs(Math.cos(angle) * 30) + 8;
          return (
            <ellipse
              key={`lon-${lon}`}
              cx="140" cy="140"
              rx={rx} ry="118"
              fill="none"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="0.6"
              transform={`rotate(${lon} 140 140)`}
            />
          );
        })}
      </g>

      {/* City dots */}
      {([
        [52, 148, "LHR"], [195, 135, "JFK"], [210, 162, "DXB"],
        [130, 88, "NRT"], [72, 190, "GRU"], [188, 212, "CPT"],
      ] as [number, number, string][]).map(([x, y, code]) => (
        <g key={code}>
          <circle cx={x} cy={y} r="3.5" fill="#4ade80" opacity="0.9" />
          <circle cx={x} cy={y} r="6" fill="none" stroke="#4ade80" strokeWidth="0.8" opacity="0.4" />
          <text x={x + 6} y={y + 1} fill="rgba(255,255,255,0.55)" fontSize="7" fontFamily="monospace">{code}</text>
        </g>
      ))}

      {/* Animated flight arcs */}
      {arcs.map(([x1, y1, cpx, cpy, x2, y2, color, delay, dur], i) => {
        const pathId = `arc-${i}`;
        const d = `M ${x1} ${y1} Q ${cpx} ${cpy} ${x2} ${y2}`;
        // Approximate length for dasharray
        const len = 220;

        return (
          <g key={i} filter="url(#pathGlow)">
            {/* Faint static arc */}
            <path d={d} fill="none" stroke={color} strokeWidth="0.8" opacity="0.2" strokeLinecap="round" />

            {/* Animated travelling segment */}
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray={`30 ${len}`}
              strokeDashoffset={len + 30}
              opacity="0.9"
            >
              <animate
                attributeName="stroke-dashoffset"
                from={len + 30}
                to={-30}
                dur={`${dur}s`}
                begin={`${delay}s`}
                repeatCount="indefinite"
                calcMode="linear"
              />
            </path>

            {/* Travelling dot (plane marker) */}
            <circle r="3.5" fill={color} opacity="0">
              <animateMotion
                path={d}
                dur={`${dur}s`}
                begin={`${delay}s`}
                repeatCount="indefinite"
                calcMode="linear"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.05;0.95;1"
                dur={`${dur}s`}
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        );
      })}

      {/* Shine highlight */}
      <ellipse cx="112" cy="105" rx="34" ry="22" fill="white" opacity="0.04" transform="rotate(-25 112 105)" />
    </svg>
  );
}

/* ── Tool cards ── */
const TOOLS = [
  {
    href: "/cover-letter",
    icon: "✉",
    label: "Visa Cover Letter",
    description: "AI-written cover letter tailored to your visa type, purpose, and personal details.",
    meta: "Schengen · UK · US · Canada · UAE",
    time: "~30 sec",
    accent: "#1e4d3b",
    accentLight: "rgba(30,77,59,0.09)",
    tag: "Most popular",
    tagDark: true,
  },
  {
    href: "/flight-itinerary",
    icon: "✈",
    label: "Flight Itinerary",
    description: "A professional travel document showing your planned flights — accepted by most embassies.",
    meta: "Round-trip · One-way",
    time: "Instant",
    accent: "#b06a1c",
    accentLight: "rgba(176,106,28,0.08)",
    tag: "Embassy accepted",
    tagDark: false,
  },
  {
    href: "/travel-plan",
    icon: "🗓",
    label: "Travel Plan",
    description: "Day-by-day itinerary that strengthens your application with a concrete plan.",
    meta: "Any destination · Any duration",
    time: "~15 sec",
    accent: "#2d5fa8",
    accentLight: "rgba(45,95,168,0.08)",
    tag: "AI-powered",
    tagDark: false,
  },
  {
    href: "/checklist",
    icon: "✓",
    label: "Document Checklist",
    description: "Know exactly what documents to bring — per country, per visa type. Nothing missed.",
    meta: "Schengen · UK · US · Canada · AU",
    time: "Instant",
    accent: "#3d3530",
    accentLight: "rgba(61,53,48,0.06)",
    tag: "Free",
    tagDark: false,
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [nationality, setNationality] = useState("");
  const [natInput, setNatInput] = useState("");
  const [showNatDrop, setShowNatDrop] = useState(false);

  const filtered = natInput.length > 0
    ? TOP_NATIONALITIES.filter(n => n.toLowerCase().startsWith(natInput.toLowerCase())).slice(0, 6)
    : TOP_NATIONALITIES.slice(0, 6);

  const selectNationality = (n: string) => {
    setNationality(n);
    setNatInput(n);
    setShowNatDrop(false);
    if (typeof window !== "undefined") sessionStorage.setItem("voyager_nationality", n);
  };

  const goTo = (href: string) => {
    if (nationality && typeof window !== "undefined") sessionStorage.setItem("voyager_nationality", nationality);
    router.push(href);
  };

  return (
    <main className="min-h-screen" style={{ background: "#f5f0e8" }}>

      {/* ══════════════════════════════════════════
          HERO  —  dark green, full height
      ══════════════════════════════════════════ */}
      <div
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #0a1f12 0%, #0f2a18 60%, #0d2316 100%)" }}
      >
        {/* Subtle dot grid */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Nav */}
        <div className="relative z-10 flex items-center justify-between px-8 py-5 md:px-14">
          <span className="logo text-[1.45rem] text-white">Voyager</span>
          <nav className="hidden md:flex items-center gap-6">
            {[["Cover Letter", "/cover-letter"], ["Flight Itinerary", "/flight-itinerary"], ["Checklist", "/checklist"]].map(([label, href]) => (
              <button key={href} type="button" onClick={() => goTo(href)}
                className="text-[11px] font-mono text-white/50 hover:text-white/90 transition-colors tracking-wide">
                {label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => goTo("/cover-letter")}
            className="text-[11px] font-mono text-white border border-white/20 hover:border-white/50 hover:bg-white/5 px-4 py-2 rounded-full transition-all">
            Get started →
          </button>
        </div>

        {/* Hero content — two columns */}
        <div className="relative z-10 max-w-6xl mx-auto px-8 md:px-14 pt-10 pb-20 md:pb-28 flex flex-col md:flex-row items-center gap-10 md:gap-4">

          {/* Left: copy */}
          <div className="flex-1 md:pr-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.22em] text-[#4ade80]/70 uppercase border border-[#4ade80]/20 px-3 py-1.5 rounded-full mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
              Free · Instant · No account needed
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(3rem,6.5vw,5.5rem)] font-display font-bold text-white leading-[1.0] tracking-tight"
            >
              Get your visa.
              <br />
              <span style={{ color: "#4ade80" }}>First try.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="mt-6 text-[1rem] leading-relaxed max-w-md"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Generate every supporting document your visa application needs in seconds. Cover letter, flight itinerary, travel plan.
            </motion.p>

            {/* Nationality picker */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="mt-7 relative max-w-xs"
            >
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-xs font-mono pointer-events-none">🌍</span>
                <input
                  type="text"
                  placeholder="Your passport country…"
                  value={natInput}
                  onChange={(e) => { setNatInput(e.target.value); setShowNatDrop(true); }}
                  onFocus={() => setShowNatDrop(true)}
                  onBlur={() => setTimeout(() => setShowNatDrop(false), 150)}
                  className="w-full bg-white/8 border border-white/20 text-white placeholder:text-white/35 rounded-full pl-9 pr-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#4ade80]/50 focus:bg-white/12 transition-all"
                />
                {nationality && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4ade80] text-xs">✓</span>
                )}
              </div>
              {showNatDrop && filtered.length > 0 && (
                <div className="absolute top-full mt-1 w-full bg-[#0f2a18] border border-white/15 rounded-xl overflow-hidden z-50 shadow-xl">
                  {filtered.map(n => (
                    <button
                      key={n}
                      type="button"
                      onMouseDown={() => selectNationality(n)}
                      className="w-full text-left px-4 py-2.5 text-sm font-mono text-white/65 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="mt-5 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => goTo("/cover-letter")}
                className="font-mono font-bold text-sm bg-[#4ade80] text-[#0a1f12] px-6 py-3 rounded-full hover:brightness-105 active:scale-95 transition-all"
              >
                Write cover letter →
              </button>
              <button
                type="button"
                onClick={() => goTo("/flight-itinerary")}
                className="font-mono text-sm text-white/70 hover:text-white border border-white/15 hover:border-white/35 px-5 py-3 rounded-full transition-all"
              >
                Flight itinerary
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="mt-10 flex items-center gap-8"
            >
              {[
                { value: "14+", label: "Visa types" },
                { value: "50+", label: "Countries" },
                { value: "Free", label: "No sign-up" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-display font-bold text-2xl text-white">{s.value}</p>
                  <p className="text-[10px] font-mono mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{s.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: animated globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="w-72 h-72 md:w-[380px] md:h-[380px] shrink-0 relative"
          >
            {/* Glow behind globe */}
            <div className="absolute inset-0 rounded-full bg-[#1e4d3b] opacity-20 blur-[60px]" />
            <GlobeViz />
          </motion.div>
        </div>

      </div>

      {/* ══════════════════════════════════════════
          TOOLS  —  cream section
      ══════════════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 md:px-8">

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-[10px] font-mono tracking-[0.2em] uppercase mb-5"
          style={{ color: "#9e8e80" }}
        >
          What Voyager generates
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOOLS.map((tool, i) => (
            <motion.button
              key={tool.href}
              type="button"
              onClick={() => goTo(tool.href)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="group text-left bg-white border border-[#e5ddd0] rounded-2xl overflow-hidden hover:-translate-y-0.5 transition-all duration-200"
              style={{ boxShadow: "0 2px 12px rgba(30,24,20,0.06)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 28px rgba(30,24,20,0.1), 0 0 0 1px ${tool.accent}22`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 12px rgba(30,24,20,0.06)";
              }}
            >
              {/* Accent bar */}
              <div className="h-[3px]" style={{ backgroundColor: tool.accent }} />

              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-base font-bold"
                    style={{ backgroundColor: tool.accentLight, color: tool.accent }}
                  >
                    {tool.icon}
                  </div>
                  <span
                    className="text-[9px] font-mono tracking-wider uppercase px-2.5 py-1 rounded-full"
                    style={
                      tool.tagDark
                        ? { background: tool.accent, color: "#fff" }
                        : { background: tool.accentLight, color: tool.accent, border: `1px solid ${tool.accent}30` }
                    }
                  >
                    {tool.tag}
                  </span>
                </div>

                <h2 className="font-display font-bold text-[1rem] leading-tight mb-2" style={{ color: "#1e1814" }}>
                  {tool.label}
                </h2>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "#6b5c50" }}>
                  {tool.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono" style={{ color: "#9e8e80" }}>{tool.meta}</span>
                  <span
                    className="text-[10px] font-mono font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: tool.accent }}
                  >
                    Open →
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <p className="text-[11px] font-mono text-center mt-10 leading-relaxed max-w-sm mx-auto" style={{ color: "#b0a090" }}>
          All documents are for visa application support purposes.
          Verify requirements with the destination embassy.
        </p>
      </div>
    </main>
  );
}
