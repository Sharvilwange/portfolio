"use client";
/**
 * components/game/SnakesLaddersSVG.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Draws snakes and ladders as SVG paths over the board.
 * Receives `boardRef` to know the rendered board dimensions.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { SNAKES, LADDERS } from "@/data/game";

// Convert a square number (1-100) to [col, row] on the board grid (0-indexed).
// Rows go from bottom (row 0 = squares 1-10) to top (row 9 = squares 91-100).
// Odd rows go left→right, even rows right→left (standard snakes & ladders layout).
function squareToGrid(sq) {
  const idx  = sq - 1;                      // 0-indexed
  const row  = Math.floor(idx / 10);        // 0 = bottom row
  const posInRow = idx % 10;
  const col  = row % 2 === 0 ? posInRow : 9 - posInRow;
  return { col, row };
}

// Convert grid cell to SVG centre coordinates given cell size
function cellCenter(sq, cellSize) {
  const { col, row } = squareToGrid(sq);
  // Board rows: row 0 = bottom → index 9 in SVG, row 9 = top → index 0 in SVG
  const svgRow = 9 - row;
  return {
    x: col * cellSize + cellSize / 2,
    y: svgRow * cellSize + cellSize / 2,
  };
}

function LadderPath({ from, to, cellSize, label }) {
  const a = cellCenter(from, cellSize);
  const b = cellCenter(to, cellSize);
  const id = `ladder-${from}-${to}`;

  return (
    <g>
      {/* Gradient fill */}
      <defs>
        <linearGradient id={id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#22c55e" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#86efac" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* Left rail */}
      <line
        x1={a.x - 4} y1={a.y} x2={b.x - 4} y2={b.y}
        stroke={`url(#${id})`} strokeWidth="4" strokeLinecap="round"
      />
      {/* Right rail */}
      <line
        x1={a.x + 4} y1={a.y} x2={b.x + 4} y2={b.y}
        stroke={`url(#${id})`} strokeWidth="4" strokeLinecap="round"
      />
      {/* Rungs */}
      {[0.25, 0.5, 0.75].map((t, i) => {
        const rx = a.x + (b.x - a.x) * t;
        const ry = a.y + (b.y - a.y) * t;
        return (
          <line key={i}
            x1={rx - 6} y1={ry} x2={rx + 6} y2={ry}
            stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round"
          />
        );
      })}
      {/* Label */}
      <text
        x={(a.x + b.x) / 2 + 10} y={(a.y + b.y) / 2}
        fill="#86efac" fontSize={cellSize * 0.13} fontFamily="monospace"
        className="pointer-events-none select-none"
      >
        {label}
      </text>
    </g>
  );
}

function SnakePath({ from, to, cellSize, label, reduced }) {
  const a   = cellCenter(from, cellSize);
  const b   = cellCenter(to,   cellSize);
  const mid = { x: (a.x + b.x) / 2 + 25, y: (a.y + b.y) / 2 };

  const d = `M ${a.x} ${a.y} Q ${mid.x} ${mid.y} ${b.x} ${b.y}`;
  const pathId = `sp-${from}-${to}`;

  return (
    <g>
      <defs>
        <path id={pathId} d={d} />
      </defs>
      {/* Snake body */}
      <motion.path
        d={d}
        fill="none"
        stroke="#ef4444"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="6 4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.85 }}
        transition={reduced ? { duration: 0 } : { duration: 1.2, ease: "easeOut" }}
      />
      {/* Snake head dot */}
      <circle cx={a.x} cy={a.y} r={6} fill="#f87171" />
      {/* Snake tail dot */}
      <circle cx={b.x} cy={b.y} r={4} fill="#fca5a5" />
      {/* Label */}
      <text
        x={mid.x + 5} y={mid.y}
        fill="#f87171" fontSize={cellSize * 0.12} fontFamily="monospace"
        className="pointer-events-none select-none"
      >
        {label}
      </text>
    </g>
  );
}

export default function SnakesLaddersSVG({ boardSize, reduced }) {
  const cellSize = boardSize / 10;

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={boardSize}
      height={boardSize}
      viewBox={`0 0 ${boardSize} ${boardSize}`}
      aria-hidden="true"
    >
      {/* Draw ladders first (behind snakes) */}
      {LADDERS.map((l) => (
        <LadderPath
          key={`l-${l.from}`}
          from={l.from}
          to={l.to}
          cellSize={cellSize}
          label={l.emoji}
        />
      ))}
      {/* Draw snakes on top */}
      {SNAKES.map((s) => (
        <SnakePath
          key={`s-${s.from}`}
          from={s.from}
          to={s.to}
          cellSize={cellSize}
          label={s.emoji}
          reduced={reduced}
        />
      ))}
    </svg>
  );
}
