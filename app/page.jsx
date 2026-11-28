import Cursor from "@/components/Cursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { About, Skills, Projects, Sites } from "@/components/Sections";
import Contact from "@/components/Contact";
// GameLoader is a "use client" component that wraps next/dynamic with ssr:false.
// ssr:false is not permitted in Server Components, so it lives in its own file.
import GameLoader from "@/components/game/GameLoader";

export default function Home() {
  return (
    <>
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Sites />
        <Contact />
        {/* 🎲 Snakes & Ladders: Career Edition */}
        <GameLoader />
      </main>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        Built with Next.js, Tailwind CSS and Framer Motion
      </footer>
    </>
  );
}
