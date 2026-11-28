"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { profile } from "@/data/portfolio";

// Add or remove sections here — "game" maps to the #game anchor
const links = ["about", "skills", "projects", "sites", "contact", "game"];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass fixed inset-x-0 top-0 z-50"
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3" aria-label="Main">
        <a href="#top" className="font-mono text-sm font-semibold text-brand-glow">&lt;{profile.name.split(" ")[0]} /&gt;</a>
        <ul className="hidden gap-7 text-sm capitalize md:flex">
          {links.map((l) => (
            <li key={l}>
              <a
                href={`#${l}`}
                className={`transition hover:text-brand-glow ${
                  l === "game"
                    ? "font-semibold text-brand-glow/90 hover:text-brand-glow"
                    : "text-slate-300"
                }`}
              >
                {l === "game" ? "🎲 game" : l}
              </a>
            </li>
          ))}
        </ul>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          <span className="text-2xl">{open ? "✕" : "☰"}</span>
        </button>
      </nav>
      {open && (
        <ul className="space-y-1 border-t border-white/10 px-5 pb-4 md:hidden">
          {links.map((l) => (
            <li key={l}>
              <a
                href={`#${l}`}
                onClick={() => setOpen(false)}
                className={`block py-2 capitalize ${
                  l === "game" ? "font-semibold text-brand-glow" : "text-slate-300"
                }`}
              >
                {l === "game" ? "🎲 game" : l}
              </a>
            </li>
          ))}
        </ul>
      )}
    </motion.header>
  );
}
