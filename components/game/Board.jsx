"use client";
/**
 * components/game/Board.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Renders the 10×10 game board with:
 *   • Zone colour-coding and labels
 *   • Chaos Monkey square indicators
 *   • Player tokens (hop animation via layout prop on Token)
 *   • SnakesLaddersSVG overlay
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useMemo, useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import Token from "./Token";
import SnakesLaddersSVG from "./SnakesLaddersSVG";
import { ZONES, CHAOS_SQUARES, WIN_SQUARE, SNAKES, LADDERS, getZone } from "@/data/game";

// Return square number for grid position (col 0-9, row 0-9 from TOP).
// Row 0 = top row (squares 91-100), row 9 = bottom row (squares 1-10).
// Even rows from board-top go left→right; odd rows right→left.
function gridToSquare(col, row) {
  const boardRow = 9 - row; // flip: row 0 from top = boardRow 9 = squares 91-100
  const idx      = boardRow * 10 + (boardRow % 2 === 0 ? col : 9 - col);
  return idx + 1;
}

// Find square position as percentage inside the board (top-left of cell)
function squareToPosition(sq, cellPct) {
  const idx      = sq - 1;
  const boardRow = Math.floor(idx / 10);
  const posInRow = idx % 10;
  const col      = boardRow % 2 === 0 ? posInRow : 9 - posInRow;
  const row      = 9 - boardRow; // convert to top-down
  return {
    left: `${col * cellPct + cellPct * 0.5}%`,
    top:  `${row * cellPct + cellPct * 0.5}%`,
  };
}

const CELL_PCT = 10; // each cell is 10% of board width

// Get zone color with low opacity for cell background
function zoneColor(sq) {
  if (sq === WIN_SQUARE) return "rgba(234,179,8,0.25)";
  const zone = getZone(sq);
  if (!zone) return "transparent";
  // Parse hex color and add opacity
  const hex = zone.color.replace("#", "");
  const r   = parseInt(hex.substring(0, 2), 16);
  const g   = parseInt(hex.substring(2, 4), 16);
  const b   = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r},${g},${b},0.18)`;
}

function Cell({ square, players, isActive }) {
  const isWin    = square === WIN_SQUARE;
  const isChaos  = CHAOS_SQUARES.includes(square);
  const isSnakeHead   = SNAKES.find((s)  => s.from === square);
  const isLadderFoot  = LADDERS.find((l) => l.from === square);
  const hasPlayer     = players.some((p) => p.square === square);

  return (
    <div
      className={`relative flex flex-col items-start justify-between overflow-hidden border border-white/5
        ${isWin ? "border-yellow-400/50" : ""}
        ${hasPlayer ? "border-brand/60" : ""}
      `}
      style={{ background: zoneColor(square) }}
      aria-label={`Square ${square}${isWin ? " – Hired!" : ""}`}
    >
      {/* Square number */}
      <span className="select-none p-0.5 font-mono text-[8px] text-white/30 leading-none">
        {square}
      </span>

      {/* Indicators */}
      {isWin && (
        <span className="absolute inset-0 flex items-center justify-center text-xs">🏆</span>
      )}
      {isChaos && (
        <span
          className="absolute bottom-0.5 right-0.5 text-[10px] select-none"
          title="Chaos Monkey"
        >🐒</span>
      )}
      {isSnakeHead && (
        <span className="absolute top-0.5 right-0.5 text-[9px] select-none" title={isSnakeHead.label}>
          {isSnakeHead.emoji}
        </span>
      )}
      {isLadderFoot && (
        <span className="absolute top-0.5 right-0.5 text-[9px] select-none" title={isLadderFoot.label}>
          {isLadderFoot.emoji}
        </span>
      )}
    </div>
  );
}

export default function Board({ players, currentPlayer, reduced }) {
  const boardRef  = useRef(null);
  const [boardPx, setBoardPx] = useState(480);

  // Track rendered board pixel size for the SVG overlay
  useEffect(() => {
    if (!boardRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setBoardPx(entry.contentRect.width);
    });
    ro.observe(boardRef.current);
    return () => ro.disconnect();
  }, []);

  // Build the 100 cells in display order (top-left → bottom-right in grid)
  const cells = useMemo(() => {
    const grid = [];
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        grid.push(gridToSquare(col, row));
      }
    }
    return grid;
  }, []);

  return (
    <div
      ref={boardRef}
      className="relative w-full"
      style={{ aspectRatio: "1" }}
      data-hover // tell Cursor.jsx to enlarge on this area
    >
      {/* Grid */}
      <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
        {cells.map((sq) => (
          <Cell
            key={sq}
            square={sq}
            players={players}
            isActive={players.some((p) => p.square === sq && p.id === currentPlayer)}
          />
        ))}
      </div>

      {/* Zone legend overlay – shown at zone borders */}
      <div className="pointer-events-none absolute inset-0">
        {ZONES.map((z) => (
          <div
            key={z.id}
            className="absolute right-0.5 select-none font-mono text-[7px] opacity-50"
            style={{
              color: z.color,
              top: `${(9 - Math.floor((z.min - 1) / 10)) * 10}%`,
            }}
          >
            {z.label}
          </div>
        ))}
      </div>

      {/* Snakes & Ladders SVG */}
      <SnakesLaddersSVG boardSize={boardPx} reduced={reduced} />

      {/* Tokens */}
      {players.map((player, i) => {
        if (player.square === 0) return null;
        const pos   = squareToPosition(player.square, CELL_PCT);
        // Stagger tokens slightly so they don't overlap perfectly
        const offset = i === 0
          ? { marginLeft: "-8px", marginTop: "-8px" }
          : { marginLeft:  "8px", marginTop:  "8px" };

        return (
          <Token
            key={player.id}
            player={player}
            isActive={i === currentPlayer}
            reduced={reduced}
            style={{
              position: "absolute",
              left: pos.left,
              top:  pos.top,
              transform: "translate(-50%, -50%)",
              zIndex: 20 + i,
              ...offset,
            }}
          />
        );
      })}
    </div>
  );
}
