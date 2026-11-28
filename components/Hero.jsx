"use client";
import { motion } from "framer-motion";
import { profile } from "@/data/portfolio";

export default function Hero() {
  return (
    <section id="top" className="grid-bg relative flex min-h-screen items-center overflow-hidden px-5 pt-20">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      <div className="relative mx-auto w-full max-w-6xl">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-brand-glow">
          Hi, my name is
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          {profile.name}.
          <span className="block bg-gradient-to-r from-brand to-cyan-300 bg-clip-text text-transparent">{profile.role}.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mt-6 max-w-xl text-lg text-slate-400"
        >
          {profile.tagline}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="mt-9 flex flex-wrap gap-4"
        >
          <a href="#projects" className="rounded-lg bg-brand px-6 py-3 font-medium text-white shadow-lg shadow-brand/30 transition hover:bg-brand-glow">View projects</a>
          <a href="#contact" className="rounded-lg border border-white/15 px-6 py-3 font-medium transition hover:border-brand-glow hover:text-brand-glow">Contact me</a>
        </motion.div>
      </div>
    </section>
  );
}
