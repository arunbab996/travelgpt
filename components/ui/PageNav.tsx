"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "Cover Letter", href: "/cover-letter" },
  { label: "Flight Itinerary", href: "/flight-itinerary" },
  { label: "Checklist", href: "/checklist" },
];

export function VoyagerLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "1.1rem", md: "1.4rem", lg: "1.8rem" };
  return (
    <Link href="/" style={{ fontFamily: "'Recoleta', serif", fontWeight: 700, fontSize: sizes[size], letterSpacing: "-0.03em", color: "inherit", textDecoration: "none" }}>
      Voyager
    </Link>
  );
}

export default function PageNav({ light = false }: { light?: boolean }) {
  const pathname = usePathname();
  const fg = light ? "#1e1814" : "#ffffff";
  const fgMuted = light ? "#9e8e80" : "rgba(255,255,255,0.5)";
  const border = light ? "rgba(30,24,20,0.12)" : "rgba(255,255,255,0.15)";
  const bg = light ? "#f5f0e8" : "#0a1f12";

  return (
    <nav
      className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 md:px-14"
      style={{ background: bg, borderBottom: `1px solid ${border}`, backdropFilter: "blur(8px)" }}
    >
      <span style={{ color: fg }}>
        <VoyagerLogo />
      </span>

      <div className="hidden md:flex items-center gap-6">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-[11px] font-mono tracking-wide transition-colors"
            style={{ color: pathname === l.href ? (light ? "#1e4d3b" : "#4ade80") : fgMuted, textDecoration: "none" }}
          >
            {l.label}
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="text-[11px] font-mono px-4 py-1.5 rounded-full border transition-all"
        style={{ color: fgMuted, borderColor: border, textDecoration: "none" }}
      >
        ← All tools
      </Link>
    </nav>
  );
}
