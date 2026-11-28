"use client";
/**
 * components/game/GameLoader.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client-component wrapper that dynamically imports the game with ssr:false.
 * next/dynamic with ssr:false is only allowed inside a "use client" file.
 * page.jsx (a Server Component) imports THIS wrapper instead of GameSection.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import dynamic from "next/dynamic";

const GameSection = dynamic(() => import("./GameSection"), {
  ssr: false,
  loading: () => (
    <section id="game" className="mx-auto max-w-6xl px-4 py-24 text-center">
      <p className="font-mono text-sm text-slate-500 animate-pulse">
        Loading game…
      </p>
    </section>
  ),
});

export default function GameLoader() {
  return <GameSection />;
}
