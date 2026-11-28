"use client";
/**
 * components/game/GameEngine.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Top-level orchestrator for the Snakes & Ladders game.
 * Wires together: useGameState hook, Board, Dice, StageCard, Commentary,
 * Achievements, Confetti, and useSound.
 *
 * Layout: board on the left, controls panel on the right (stacks on mobile).
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useEffect, useRef, useCallback, useState, useReducer } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

import { useGameState, GAME_STATUS } from "./useGameState";
import Board      from "./Board";
import Dice       from "./Dice";
import StageCard  from "./StageCard";
import Commentary from "./Commentary";
import Achievements from "./Achievements";
import Confetti   from "./Confetti";
import { useSound } from "./useSound";
import { ZONES, WIN_SQUARE } from "@/data/game";

// ─── Progress bar: stages unlocked ───────────────────────────────────────────
function StagesProgress({ unlockedZones }) {
  const total = ZONES.length;
  const count = unlockedZones.length;
  return (
    <div className="rounded-lg border border-white/10 bg-panel/50 p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-xs text-slate-400">Stages unlocked</span>
        <span className="font-mono text-xs font-bold text-brand-glow">{count}/{total}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-glow"
          animate={{ width: `${(count / total) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
      <div className="mt-2 flex gap-1 flex-wrap">
        {ZONES.map((z) => (
          <span
            key={z.id}
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] transition
              ${unlockedZones.includes(z.id)
                ? "bg-brand/20 text-brand-glow"
                : "bg-white/5 text-slate-600"}`}
          >
            {z.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Player score card ────────────────────────────────────────────────────────
function PlayerCard({ player, isActive, square }) {
  return (
    <div className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition
      ${isActive ? "border-brand/60 bg-brand/10" : "border-white/10 bg-panel/40"}`}>
      <span className="text-xl">{player.isHuman ? "🧑‍💻" : "🖥️"}</span>
      <div className="flex-1 min-w-0">
        <p className="truncate font-semibold text-sm text-white">{player.name}</p>
        <p className="font-mono text-xs text-slate-400">Square {square} / 100</p>
      </div>
      {isActive && (
        <span className="rounded bg-brand/20 px-1.5 py-0.5 font-mono text-[10px] text-brand-glow animate-pulse">
          turn
        </span>
      )}
    </div>
  );
}

// ─── Win / Lose screen ────────────────────────────────────────────────────────
function EndScreen({ status, stats, bestScore, streak, onReset }) {
  const isWin = status === GAME_STATUS.WIN;
  return (
    <motion.div
      className="flex flex-col items-center gap-4 py-8 text-center"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
    >
      <div className="text-6xl">{isWin ? "🎉" : "😭"}</div>
      <h3 className="text-2xl font-bold text-white">
        {isWin ? "You're Hired!" : "Better luck next sprint!"}
      </h3>
      <p className="max-w-xs text-sm text-slate-400">
        {isWin
          ? `Completed in ${stats.turns} turns. ${bestScore && stats.turns <= bestScore ? "🏆 New best!" : ""}`
          : "Legacy Server still running strong. Rematch?"}
      </p>

      {/* Stats row */}
      <div className="flex gap-4 font-mono text-xs text-slate-400">
        <span>🎲 {stats.turns} turns</span>
        <span>🐍 {stats.snakesHit} snakes</span>
        <span>🪜 {stats.laddersHit} ladders</span>
        {streak > 0 && <span>🔥 {streak} streak</span>}
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={onReset}
          className="rounded-lg bg-brand px-5 py-2.5 font-medium text-white shadow-lg shadow-brand/30 transition hover:bg-brand-glow"
        >
          {isWin ? "Play again" : "Rematch!"}
        </button>
        {isWin && (
          <>
            <a
              href="#contact"
              className="rounded-lg border border-brand/40 px-5 py-2.5 font-medium text-brand-glow transition hover:bg-brand/10"
            >
              Contact me
            </a>
            <a
              href="#projects"
              className="rounded-lg border border-white/15 px-5 py-2.5 font-medium text-slate-300 transition hover:border-white/30"
            >
              View projects
            </a>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main GameEngine ──────────────────────────────────────────────────────────
export default function GameEngine() {
  const { state, roll, diceDone, moveDone, chaosResolve, closeZone, closeEvent, reset, setTwoPlayer } =
    useGameState(false);

  const { play, muted, toggleMute } = useSound();
  const confettiRef = useRef(null);
  const boardRef    = useRef(null);
  const shakeControls = useAnimation();

  const { status, players, currentPlayer, diceValue, commentary,
          unlockedZones, stats, achievements, streak, bestScore,
          lastEvent, twoPlayer } = state;

  // ─── Keyboard shortcut (Space = roll) ───────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.target.tagName === "INPUT") return;
      e.preventDefault();
      if (canRoll) handleRoll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, currentPlayer]);

  // ─── React to status changes ─────────────────────────────────────────────
  useEffect(() => {
    if (status === GAME_STATUS.ROLLING) {
      play("dice");
    }
    if (status === GAME_STATUS.LADDER) {
      play("ladder");
      confettiRef.current?.trigger();
    }
    if (status === GAME_STATUS.SNAKE) {
      play("snake");
      // Screen shake
      shakeControls.start({
        x: [0, -10, 10, -8, 8, -4, 4, 0],
        transition: { duration: 0.5 },
      });
    }
    if (status === GAME_STATUS.WIN) {
      play("win");
      confettiRef.current?.trigger(undefined, undefined, 150);
    }
    if (status === GAME_STATUS.CHAOS) {
      play("chaos");
    }
  }, [status, play, shakeControls]);

  // ─── Token hop animation sequencing ──────────────────────────────────────
  // After dice animation completes, token moves via layout animation (Framer Motion).
  // We just need to call moveDone after a delay proportional to distance.
  useEffect(() => {
    if (status !== GAME_STATUS.MOVING) return;
    const player = players[currentPlayer];
    const dist   = Math.abs(player.square - player.prevSquare);
    const delay  = Math.min(300 + dist * 60, 1800);
    const t = setTimeout(moveDone, delay);
    return () => clearTimeout(t);
  }, [status, players, currentPlayer, moveDone]);

  // ─── Auto-resolve chaos ───────────────────────────────────────────────────
  useEffect(() => {
    if (status !== GAME_STATUS.CHAOS) return;
    // Show card for 2.5s then auto-resolve
    const chaosType = lastEvent?.chaosType ?? "bonus";
    const t = setTimeout(() => chaosResolve(chaosType), 2500);
    return () => clearTimeout(t);
  }, [status, lastEvent, chaosResolve]);

  // ─── Track best score ─────────────────────────────────────────────────────
  useEffect(() => {
    if (status === GAME_STATUS.WIN) {
      if (!bestScore || stats.turns < bestScore) {
        try { localStorage.setItem("snl_best", String(stats.turns)); } catch {}
      }
    }
  }, [status, stats.turns, bestScore]);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const isCurrentHuman = players[currentPlayer]?.isHuman;
  const isCardVisible  = [GAME_STATUS.ZONE, GAME_STATUS.SNAKE, GAME_STATUS.LADDER, GAME_STATUS.CHAOS].includes(status);
  const isEnd          = [GAME_STATUS.WIN, GAME_STATUS.LOSE].includes(status);
  const canRoll        = (status === GAME_STATUS.IDLE) && isCurrentHuman;

  const handleRoll = useCallback(() => {
    if (!canRoll) return;
    roll();
  }, [canRoll, roll]);

  const handleDiceDone = useCallback(() => {
    if (status === GAME_STATUS.ROLLING) diceDone();
  }, [status, diceDone]);

  const handleCloseCard = useCallback(() => {
    if (status === GAME_STATUS.ZONE) closeZone();
    else closeEvent();
  }, [status, closeZone, closeEvent]);

  // Determine which reduced motion setting is active
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <section id="game" className="mx-auto max-w-6xl px-4 py-24" aria-label="Snakes & Ladders: Career Edition">
      {/* Section heading */}
      <motion.h2
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-2 flex items-center gap-4 text-3xl font-bold text-white"
      >
        <span className="font-mono text-xl text-brand-glow">/</span>
        Snakes &amp; Ladders: Career Edition
        <span className="h-px flex-1 bg-white/10" />
      </motion.h2>
      <p className="mb-8 ml-9 text-sm text-slate-500">
        The fun way to explore this portfolio. Roll the dice, survive DevOps disasters, and find out why I&apos;m worth hiring.
      </p>

      {/* Controls row: 2-player toggle + mute + best score */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setTwoPlayer(!twoPlayer)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-mono transition
            ${twoPlayer ? "border-brand/60 bg-brand/15 text-brand-glow" : "border-white/10 text-slate-400 hover:border-white/20"}`}
        >
          {twoPlayer ? "👥 2 Player" : "🤖 vs Legacy Server"}
        </button>
        <button
          onClick={toggleMute}
          aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-mono text-slate-400 transition hover:border-white/20"
        >
          {muted ? "🔇 Sound off" : "🔊 Sound on"}
        </button>
        {bestScore && (
          <span className="ml-auto font-mono text-xs text-slate-500">
            🏆 Best: {bestScore} turns
          </span>
        )}
        {streak > 1 && (
          <span className="font-mono text-xs text-yellow-400">🔥 {streak} win streak</span>
        )}
      </div>

      {/* Main layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">

        {/* ── Board area ── */}
        <motion.div
          ref={boardRef}
          animate={shakeControls}
          className="relative w-full max-w-[600px] flex-shrink-0 self-center rounded-2xl border border-white/10 bg-panel/60 p-2 shadow-2xl lg:self-start"
        >
          <Board
            players={players}
            currentPlayer={currentPlayer}
            reduced={reduced}
          />

          {/* Zone legend strip below board */}
          <div className="mt-2 flex flex-wrap gap-1 justify-center">
            {[{ label: "Start", color: "#334155" }, ...ZONES.map((z) => ({ label: z.label, color: z.color })), { label: "🏆 Hired!", color: "#854d0e" }].map((z) => (
              <span
                key={z.label}
                className="rounded px-1.5 py-0.5 font-mono text-[9px]"
                style={{ background: z.color + "33", color: z.color === "#334155" ? "#94a3b8" : z.color, border: `1px solid ${z.color}44` }}
              >
                {z.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ── Control panel ── */}
        <div className="flex flex-1 flex-col gap-4">

          {/* Player cards */}
          {players.map((p, i) => (
            <PlayerCard
              key={p.id}
              player={p}
              isActive={i === currentPlayer && !isEnd}
              square={p.square}
            />
          ))}

          {/* Progress bar */}
          <StagesProgress unlockedZones={unlockedZones} />

          {/* Dice + roll button */}
          {!isEnd && (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-white/10 bg-panel/50 p-4">
              <Dice
                rolling={status === GAME_STATUS.ROLLING}
                value={diceValue}
                onDone={handleDiceDone}
                disabled={!canRoll}
              />
              <button
                onClick={handleRoll}
                disabled={!canRoll}
                aria-label="Roll dice (Space)"
                className={`w-full rounded-lg py-3 font-semibold transition
                  ${canRoll
                    ? "bg-brand text-white shadow-lg shadow-brand/30 hover:bg-brand-glow focus-visible:ring-2 focus-visible:ring-brand"
                    : "cursor-not-allowed bg-white/5 text-slate-600"}`}
              >
                {status === GAME_STATUS.CPU_TURN ? "Legacy Server rolling…" :
                 status === GAME_STATUS.ROLLING  ? "Rolling…" :
                 status === GAME_STATUS.MOVING   ? "Moving…" :
                 "🎲 Roll Dice  [Space]"}
              </button>
            </div>
          )}

          {/* Commentary */}
          <Commentary text={commentary} />

          {/* Stats strip */}
          {!isEnd && (
            <div className="flex justify-around font-mono text-[10px] text-slate-500">
              <span>🎲 {stats.turns} turns</span>
              <span>🐍 {stats.snakesHit} snakes</span>
              <span>🪜 {stats.laddersHit} ladders</span>
              <span>🐒 {stats.chaosHit} chaos</span>
            </div>
          )}

          {/* Win / Lose screen */}
          {isEnd && (
            <EndScreen
              status={status}
              stats={stats}
              bestScore={bestScore}
              streak={streak}
              onReset={reset}
            />
          )}
        </div>
      </div>

      {/* Stage-unlock / event card modal */}
      <StageCard
        visible={isCardVisible}
        event={lastEvent}
        onClose={handleCloseCard}
      />

      {/* Achievement toasts */}
      <Achievements unlockedIds={achievements} />

      {/* Confetti canvas */}
      <Confetti ref={confettiRef} />
    </section>
  );
}
