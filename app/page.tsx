"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import NationalityModal from "@/components/ui/NationalityModal";

/* ── Animated Globe (orthographic projection, center λ₀=−10°, φ₀=20°) ── */
function GlobeViz() {
  const R = 118, cx = 140, cy = 140;
  const φ0 = 20 * Math.PI / 180;
  const λ0 = -10 * Math.PI / 180;

  const project = (lat: number, lon: number) => {
    const φ = lat * Math.PI / 180;
    const λ = lon * Math.PI / 180 - λ0;
    const vis = Math.sin(φ0) * Math.sin(φ) + Math.cos(φ0) * Math.cos(φ) * Math.cos(λ) > 0;
    return {
      x: cx + R * Math.cos(φ) * Math.sin(λ),
      y: cy - R * (Math.sin(φ) * Math.cos(φ0) - Math.cos(φ) * Math.sin(φ0) * Math.cos(λ)),
      visible: vis,
    };
  };

  /* Meridian SVG paths */
  const meridianLons = [-80, -50, -20, 10, 40, 70];
  const meridianPaths = meridianLons.map((lon) => {
    let d = ""; let wasVis = false;
    for (let lat = -88; lat <= 88; lat += 3) {
      const { x, y, visible } = project(lat, lon);
      if (visible) {
        d += `${!wasVis ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
        wasVis = true;
      } else { wasVis = false; }
    }
    return d;
  });

  /* Simplified continent outlines — all coords in front hemisphere */
  const CONTINENTS: [number, number][][] = [
    // Europe
    [[36,-9],[43,-9],[44,-1],[51,2],[58,5],[71,25],[69,29],[62,25],
     [55,22],[54,18],[47,14],[45,12],[42,12],[37,15],[36,12],[36,-5]],
    // Africa
    [[37,10],[37,-5],[15,-17],[5,-14],[-5,-8],[-20,-17],
     [-35,18],[-26,33],[10,42],[12,44],[22,37],[27,34]],
    // North/Central America (east portion visible from Atlantic)
    [[70,-55],[50,-55],[47,-53],[45,-74],[42,-82],[40,-74],[36,-76],
     [25,-80],[19,-70],[10,-62],[8,-60],[5,-57],[5,-78],[10,-85],
     [20,-88],[22,-97],[30,-97],[37,-76],[50,-67]],
    // South America
    [[10,-73],[12,-62],[5,-52],[0,-50],[-5,-35],[-10,-37],
     [-23,-43],[-34,-53],[-55,-67],[-42,-64],[-15,-39],[0,-50]],
    // Greenland
    [[60,-44],[72,-22],[83,-35],[84,-56],[72,-52],[62,-44]],
    // Arabia / Middle East
    [[30,32],[37,36],[37,50],[22,58],[15,50],[12,43],[22,37],[27,34]],
  ];

  const continentPoints = CONTINENTS.map((coords) =>
    coords.map(([lat, lon]) => {
      const { x, y } = project(lat, lon);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ')
  );

  /* Cities: geographically accurate for this view */
  const cities: [number, number, string][] = [
    [51.5,  -0.5, "LHR"],  // London
    [40.7, -73.8, "JFK"],  // New York
    [25.3,  55.4, "DXB"],  // Dubai
    [-1.3,  36.8, "NBO"],  // Nairobi
    [-23.4,-46.5, "GRU"],  // São Paulo
    [-33.9, 18.4, "CPT"],  // Cape Town
  ];

  /* Flight arcs */
  const arcDefs: [number, number, number, number, string, number, number][] = [
    [40.7,-73.8, 51.5,-0.5,  "#4ade80", 0,   3.8],  // JFK→LHR
    [51.5,-0.5,  25.3, 55.4, "#4ade80", 1.4, 3.4],  // LHR→DXB
    [-23.4,-46.5,-33.9,18.4, "#86efac", 0.7, 4.5],  // GRU→CPT
    [-1.3, 36.8, 51.5,-0.5,  "#86efac", 2.6, 3.9],  // NBO→LHR
  ];

  const arcPaths = arcDefs.map(([lat1,lon1,lat2,lon2,color,delay,dur]) => {
    const p1 = project(lat1, lon1);
    const p2 = project(lat2, lon2);
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = mx - cx, dy = my - cy;
    const cpx = mx - dx * 0.28;
    const cpy = my - dy * 0.28 - 18;
    return {
      d: `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q${cpx.toFixed(1)} ${cpy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
      color, delay, dur,
    };
  });

  return (
    <svg viewBox="0 0 280 280" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="gGrad" cx="33%" cy="28%" r="72%">
          <stop offset="0%"   stopColor="#2d7a52" stopOpacity="0.65" />
          <stop offset="42%"  stopColor="#164530" stopOpacity="0.92" />
          <stop offset="78%"  stopColor="#0a2a1a" stopOpacity="0.97" />
          <stop offset="100%" stopColor="#060f09" />
        </radialGradient>
        <radialGradient id="atmoGrad" cx="50%" cy="50%" r="50%">
          <stop offset="83%" stopColor="transparent" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0.1" />
        </radialGradient>
        <clipPath id="gClip"><circle cx="140" cy="140" r="118" /></clipPath>
        <filter id="arcGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="dotGlow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Atmosphere */}
      <circle cx="140" cy="140" r="125" fill="url(#atmoGrad)" />
      <circle cx="140" cy="140" r="123" fill="none" stroke="#4ade80" strokeWidth="0.9" opacity="0.08" />
      <circle cx="140" cy="140" r="128" fill="none" stroke="#4ade80" strokeWidth="0.4" opacity="0.04" />

      {/* Globe sphere */}
      <circle cx="140" cy="140" r="118" fill="url(#gGrad)" />

      {/* Grid — clipped */}
      <g clipPath="url(#gClip)" opacity="0.14">
        {/* Latitude ellipses (orthographic, tilt 20°) */}
        {[-60, -30, 0, 30, 60].map((lat) => {
          const φ = lat * Math.PI / 180;
          const rx = R * Math.cos(φ);
          const ry = R * Math.cos(φ) * Math.sin(φ0);
          const latCy = cy - R * Math.sin(φ) * Math.cos(φ0);
          return (
            <ellipse key={lat} cx={cx} cy={latCy} rx={rx} ry={ry}
              fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="0.55" />
          );
        })}
        {/* Meridians */}
        {meridianPaths.map((d, i) => d && (
          <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.85)"
            strokeWidth="0.55" strokeLinecap="round" />
        ))}
      </g>

      {/* Continent fills */}
      <g clipPath="url(#gClip)">
        {continentPoints.map((pts, i) => (
          <polygon key={`cont-${i}`} points={pts}
            fill="#2a6a48" fillOpacity="0.28"
            stroke="#4ade80" strokeWidth="0.6" strokeOpacity="0.4"
            strokeLinejoin="round" />
        ))}
      </g>

      {/* Flight arcs */}
      {arcPaths.map((arc, i) => (
        <g key={i} filter="url(#arcGlow)" clipPath="url(#gClip)">
          <path d={arc.d} fill="none" stroke={arc.color} strokeWidth="0.8" opacity="0.2" strokeLinecap="round" />
          <path d={arc.d} fill="none" stroke={arc.color} strokeWidth="2" strokeLinecap="round"
            strokeDasharray="26 220" strokeDashoffset="246" opacity="0.92">
            <animate attributeName="stroke-dashoffset" from="246" to="-26"
              dur={`${arc.dur}s`} begin={`${arc.delay}s`} repeatCount="indefinite" />
          </path>
          <path d="M6,0 L0,-2.5 L-3.5,-4.5 L-3,-1.5 L-5,0 L-3,1.5 L-3.5,4.5 L0,2.5 Z"
            fill={arc.color} opacity="0">
            <animateMotion path={arc.d} dur={`${arc.dur}s`} begin={`${arc.delay}s`}
              repeatCount="indefinite" rotate="auto" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.94;1"
              dur={`${arc.dur}s`} begin={`${arc.delay}s`} repeatCount="indefinite" />
          </path>
        </g>
      ))}

      {/* City dots */}
      {cities.map(([lat, lon, code]) => {
        const { x, y, visible } = project(lat, lon);
        if (!visible) return null;
        const labelRight = x < cx;
        return (
          <g key={code} filter="url(#dotGlow)">
            <circle cx={x} cy={y} r="3.2" fill="#4ade80" opacity="0.95" />
            <circle cx={x} cy={y} r="6.5" fill="none" stroke="#4ade80" strokeWidth="0.7" opacity="0.32" />
            <text
              x={labelRight ? x - 7 : x + 7}
              y={y}
              fill="rgba(255,255,255,0.62)"
              fontSize="6.5"
              fontFamily="monospace"
              textAnchor={labelRight ? "end" : "start"}
              dominantBaseline="middle"
            >{code}</text>
          </g>
        );
      })}

      {/* Specular highlight */}
      <ellipse cx="108" cy="100" rx="30" ry="19" fill="white" opacity="0.045" transform="rotate(-28 108 100)" />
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
    needsNationality: true,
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
    needsNationality: true,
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
    needsNationality: false,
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
    needsNationality: true,
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDest, setModalDest] = useState("/cover-letter");

  const openTool = (href: string, needsNationality: boolean) => {
    if (needsNationality) {
      setModalDest(href);
      setModalOpen(true);
    } else {
      router.push(href);
    }
  };

  const handleModalContinue = (nationality: string, href: string) => {
    setModalOpen(false);
    if (nationality && typeof window !== "undefined") {
      sessionStorage.setItem("voyager_nationality", nationality);
    }
    router.push(href);
  };

  return (
    <main className="min-h-screen" style={{ background: "#f5f0e8" }}>

      <NationalityModal
        open={modalOpen}
        destination={modalDest}
        onClose={() => setModalOpen(false)}
        onContinue={handleModalContinue}
      />

      {/* ── HERO ── */}
      <div
        className="relative overflow-hidden min-h-screen flex flex-col"
        style={{ background: "linear-gradient(160deg, #0a1f12 0%, #0f2a18 60%, #0d2316 100%)" }}
      >
        {/* Dot grid texture */}
        <div className="absolute inset-0 opacity-[0.055]"
          style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

        {/* Nav */}
        <div className="relative z-10 flex items-center justify-between px-8 py-5 md:px-14">
          <span className="logo text-[1.45rem] text-white">Voyager</span>
          <nav className="hidden md:flex items-center gap-6">
            {([["Cover Letter","/cover-letter",true],["Flight Itinerary","/flight-itinerary",true],["Checklist","/checklist",true]] as [string,string,boolean][]).map(([label,href,needs]) => (
              <button key={href} type="button" onClick={() => openTool(href, needs)}
                className="text-[11px] font-mono text-white/50 hover:text-white/90 transition-colors tracking-wide">
                {label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => openTool("/cover-letter", true)}
            className="text-[11px] font-mono text-white border border-white/20 hover:border-white/50 hover:bg-white/5 px-4 py-2 rounded-full transition-all">
            Get started →
          </button>
        </div>

        {/* Hero — two column layout */}
        <div className="relative z-10 flex-1 max-w-6xl mx-auto px-8 md:px-14 pt-10 pb-24 md:pb-32 flex flex-col md:flex-row items-center gap-10 md:gap-4">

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
              Generate every supporting document your visa application needs in seconds — cover letter, flight itinerary, travel plan.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => openTool("/cover-letter", true)}
                className="font-mono font-bold text-sm bg-[#4ade80] text-[#0a1f12] px-6 py-3 rounded-full hover:brightness-105 active:scale-95 transition-all"
              >
                Write cover letter →
              </button>
              <button
                type="button"
                onClick={() => openTool("/flight-itinerary", true)}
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

          {/* Right: globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="w-72 h-72 md:w-[380px] md:h-[380px] shrink-0 relative"
          >
            <div className="absolute inset-0 rounded-full bg-[#1e4d3b] opacity-18 blur-[70px]" />
            <GlobeViz />
          </motion.div>
        </div>
      </div>

      {/* ── TOOLS SECTION ── */}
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
              onClick={() => openTool(tool.href, tool.needsNationality)}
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
              <div className="h-[3px]" style={{ backgroundColor: tool.accent }} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base font-bold"
                    style={{ backgroundColor: tool.accentLight, color: tool.accent }}>
                    {tool.icon}
                  </div>
                  <span className="text-[9px] font-mono tracking-wider uppercase px-2.5 py-1 rounded-full"
                    style={tool.tagDark
                      ? { background: tool.accent, color: "#fff" }
                      : { background: tool.accentLight, color: tool.accent, border: `1px solid ${tool.accent}30` }
                    }>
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
                  <span className="text-[10px] font-mono font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: tool.accent }}>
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
