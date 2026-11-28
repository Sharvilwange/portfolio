"use client";
/**
 * components/game/Achievements.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Toast-style achievement notifications.
 * Tracks which toasts have already been shown to avoid repeat popups.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ACHIEVEMENTS } from "@/data/game";

export default function Achievements({ unlockedIds }) {
  const [queue,  setQueue]  = useState([]);   // achievements currently toasting
  const shownRef = useRef(new Set());         // ids already shown this session

  useEffect(() => {
    unlockedIds.forEach((id) => {
      if (shownRef.current.has(id)) return;
      shownRef.current.add(id);
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach) return;
      setQueue((q) => [...q, { ...ach, key: `${id}-${Date.now()}` }]);
    });
  }, [unlockedIds]);

  // Auto-dismiss each toast after 3.5 s
  useEffect(() => {
    if (queue.length === 0) return;
    const t = setTimeout(() => {
      setQueue((q) => q.slice(1));
    }, 3500);
    return () => clearTimeout(t);
  }, [queue]);

  return (
    <div className="pointer-events-none fixed bottom-6 right-4 z-[300] flex flex-col-reverse gap-2">
      <AnimatePresence>
        {queue.map((ach) => (
          <motion.div
            key={ach.key}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0  }}
            exit={{    opacity: 0, x: 80  }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="flex items-center gap-3 rounded-xl border border-brand/40 bg-panel/90 px-4 py-3 shadow-xl backdrop-blur"
            role="status"
            aria-live="polite"
          >
            <span className="text-2xl">{ach.icon}</span>
            <div>
              <p className="font-semibold text-white">{ach.label}</p>
              <p className="text-xs text-slate-400">{ach.desc}</p>
            </div>
            <span className="ml-1 rounded bg-brand/20 px-2 py-0.5 font-mono text-xs text-brand-glow">
              Achievement!
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
