"use client";
/**
 * components/game/Token.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Renders a player token that hops square-by-square across the board.
 * Receives the target square and uses Framer Motion layout animations.
 * The parent Board component positions each token via CSS absolute positioning
 * keyed to the square number; this component handles the spring transition.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { motion } from "framer-motion";

// Offset tokens slightly so both don't overlap exactly on the same square
const OFFSETS = [
  { x: "-30%", y: "-30%" },
  { x:  "30%", y:  "30%" },
];

export default function Token({ player, style, isActive, reduced }) {
  const isHuman = player.isHuman;

  return (
    <motion.div
      layout
      layoutId={`token-${player.id}`}
      style={style}
      initial={false}
      animate={{
        scale: isActive ? 1.25 : 1,
        filter: isActive
          ? "drop-shadow(0 0 8px rgba(96,165,250,0.9))"
          : "drop-shadow(0 0 3px rgba(0,0,0,0.5))",
      }}
      transition={
        reduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 160, damping: 18, mass: 0.7 }
      }
      className="pointer-events-none absolute"
      aria-label={`${player.name} token on square ${player.square}`}
      role="img"
    >
      <div
        className={`flex items-center justify-center rounded-full text-lg font-bold shadow-lg
          ${isHuman
            ? "bg-brand text-white border-2 border-brand-glow"
            : "bg-red-700 text-white border-2 border-red-400"
          }`}
        style={{ width: 32, height: 32, fontSize: 16 }}
      >
        {isHuman ? "🧑‍💻" : "🖥️"}
      </div>
    </motion.div>
  );
}
