"use client";
/**
 * components/game/Commentary.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Witty animated commentary bar that reacts to game events.
 * Uses aria-live="polite" for accessibility.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { motion, AnimatePresence } from "framer-motion";

export default function Commentary({ text }) {
  return (
    <div
      className="relative min-h-[2.5rem] rounded-lg border border-white/10 bg-panel/50 px-4 py-2 text-center"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{    opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="font-mono text-sm text-brand-glow"
        >
          {text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
