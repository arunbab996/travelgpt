"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NATIONALITIES = [
  "Nigerian","Indian","Pakistani","Ghanaian","Bangladeshi","Kenyan","South African",
  "Filipino","Egyptian","Sri Lankan","Brazilian","Chinese","Indonesian","Iranian",
  "Moroccan","Ethiopian","Ugandan","Tanzanian","Cameroonese","Zimbabwean",
  "British","American","Canadian","Australian","French","German","Italian",
  "Spanish","Dutch","Turkish","Algerian","Tunisian","Jordanian","Lebanese",
  "Nepalese","Vietnamese","Thai","Malaysian","Colombian","Mexican",
];

interface Props {
  open: boolean;
  destination: string;
  onClose: () => void;
  onContinue: (nationality: string, href: string) => void;
}

export default function NationalityModal({ open, destination, onClose, onContinue }: Props) {
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const saved = typeof window !== "undefined" ? sessionStorage.getItem("voyager_nationality") : "";
      if (saved) { setSelected(saved); setInput(saved); }
      else { setSelected(""); setInput(""); }
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  const filtered = input.length > 0
    ? NATIONALITIES.filter(n => n.toLowerCase().startsWith(input.toLowerCase())).slice(0, 7)
    : NATIONALITIES.slice(0, 7);

  const pick = (n: string) => { setSelected(n); setInput(n); setShowDrop(false); };

  const handleContinue = () => {
    if (selected && typeof window !== "undefined") sessionStorage.setItem("voyager_nationality", selected);
    onContinue(selected, destination);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(6,15,9,0.78)", backdropFilter: "blur(14px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#faf7f1] rounded-3xl p-8 w-full max-w-sm shadow-2xl border border-[#e5ddd0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-11 rounded-2xl bg-[#1e4d3b]/10 flex items-center justify-center mb-5 text-lg">
              🌍
            </div>

            <h2 className="text-[1.25rem] font-display font-bold text-[#1e1814] mb-1 leading-tight">
              Your passport country
            </h2>
            <p className="text-sm text-[#6b5c50] mb-6 leading-relaxed">
              We&apos;ll pre-fill your nationality and tailor the document to your situation.
            </p>

            <div className="relative mb-5">
              <input
                ref={inputRef}
                type="text"
                placeholder="Type nationality… e.g. Nigerian"
                value={input}
                onChange={(e) => { setInput(e.target.value); setSelected(""); setShowDrop(true); }}
                onFocus={() => setShowDrop(true)}
                onBlur={() => setTimeout(() => setShowDrop(false), 160)}
                className="w-full bg-white border border-[#e5ddd0] rounded-2xl px-4 py-3 text-sm text-[#1e1814] placeholder:text-[#c4b5a5] focus:outline-none focus:border-[#1e4d3b] focus:ring-2 focus:ring-[#1e4d3b]/10 transition-all pr-10"
              />
              {selected && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1e4d3b] text-sm font-bold">✓</span>
              )}
              <AnimatePresence>
                {showDrop && filtered.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="absolute top-full mt-1.5 w-full bg-white border border-[#e5ddd0] rounded-2xl overflow-hidden z-50 shadow-lg"
                  >
                    {filtered.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onMouseDown={() => pick(n)}
                        className="w-full text-left px-4 py-2.5 text-sm text-[#6b5c50] hover:bg-[#faf7f1] hover:text-[#1e1814] transition-colors"
                      >
                        {n}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              disabled={!selected}
              className="w-full bg-[#1e4d3b] text-white font-mono text-sm font-bold py-3.5 rounded-full hover:brightness-110 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed mb-2.5"
            >
              Continue →
            </button>
            <button
              type="button"
              onClick={() => onContinue("", destination)}
              className="w-full text-[#c4b5a5] font-mono text-xs py-2 hover:text-[#9e8e80] transition-colors"
            >
              Skip — continue without personalising
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
