import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void:      "#f5f0e8",
        surface:   "#ffffff",
        elevated:  "#faf7f1",
        border:    "#e5ddd0",
        muted:     "#c4b5a5",
        subtle:    "#9e8e80",
        secondary: "#6b5c50",
        primary:   "#1e1814",
        accent:    "#1e4d3b",
        highlight: "#c17f3a",
      },
      fontFamily: {
        sans:    ["var(--font-sans)", "system-ui", "sans-serif"],
        mono:    ["var(--font-mono)", "monospace"],
        display: ["var(--font-display)", "Georgia", "serif"],
        serif:   ["var(--font-serif)", "Georgia", "serif"],
      },
      fontSize: {
        "2xs": "0.65rem",
      },
      boxShadow: {
        card:         "0 1px 3px rgba(30,24,20,0.06), 0 4px 12px rgba(30,24,20,0.04)",
        "card-hover": "0 2px 8px rgba(30,24,20,0.1), 0 8px 24px rgba(30,24,20,0.08)",
        "card-focus": "0 0 0 2px rgba(30,77,59,0.25)",
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-out forwards",
        "fade-up":    "fadeUp 0.5s ease-out forwards",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.5" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
