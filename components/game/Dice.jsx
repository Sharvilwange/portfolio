"use client";
/**
 * components/game/Dice.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Animated 3D-ish dice with Framer Motion.
 * Shows rolling animation, then snaps to the rolled face.
 * Calls onDone() after the animation completes.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Dot layouts for each face 1-6
const FACES = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
};

function DiceFace({ value, size = 72 }) {
  const dots = FACES[value] ?? FACES[1];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={`Dice showing ${value}`}
      className="select-none"
    >
      {/* Face background */}
      <rect x="2" y="2" width="96" height="96" rx="16" ry="16"
        fill="#0d1424" stroke="#3b82f6" strokeWidth="3"
        style={{ filter: "drop-shadow(0 0 8px rgba(59,130,246,0.5))" }}
      />
      {/* Dots */}
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="8" fill="#60a5fa" />
      ))}
    </svg>
  );
}

export default function Dice({ rolling, value, onDone, disabled }) {
  // During rolling, cycle through random faces quickly
  const [displayValue, setDisplayValue] = useState(value ?? 1);
  const cycleRef = useRef(null);
  const doneRef  = useRef(false);

  useEffect(() => {
    if (!rolling) {
      clearInterval(cycleRef.current);
      setDisplayValue(value ?? 1);
      doneRef.current = false;
      return;
    }
    doneRef.current = false;
    let count = 0;
    // Cycle fast for 700ms, slow for another 400ms, then resolve
    cycleRef.current = setInterval(() => {
      count++;
      setDisplayValue(Math.ceil(Math.random() * 6));
      if (count === 10) {
        clearInterval(cycleRef.current);
        cycleRef.current = setInterval(() => {
          count++;
          setDisplayValue(Math.ceil(Math.random() * 6));
          if (count >= 14) {
            clearInterval(cycleRef.current);
            setDisplayValue(value ?? 1);
            // Notify parent after a short pause
            setTimeout(() => { if (!doneRef.current) { doneRef.current = true; onDone?.(); } }, 350);
          }
        }, 120);
      }
    }, 60);

    return () => clearInterval(cycleRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolling, value]);

  return (
    <motion.div
      animate={rolling
        ? { rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.1, 0.95, 1.05, 1] }
        : { rotate: 0, scale: 1 }}
      transition={rolling
        ? { duration: 0.9, ease: "easeInOut" }
        : { duration: 0.2 }}
      className={`cursor-pointer select-none ${disabled ? "opacity-40" : ""}`}
      aria-live="polite"
    >
      <DiceFace value={displayValue} />
    </motion.div>
  );
}
