"use client";
/**
 * components/game/GameSection.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Thin wrapper exported from the game folder.
 * This is what page.jsx imports via next/dynamic so the heavy game bundle
 * is only loaded when the section scrolls into view.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import GameEngine from "./GameEngine";
export default function GameSection() {
  return <GameEngine />;
}
