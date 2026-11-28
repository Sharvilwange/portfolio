"use client";
import { motion } from "framer-motion";
import { profile, skills, projects, sites } from "@/data/portfolio";

const fade = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6 },
};

function Section({ id, title, children }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-24">
      <motion.h2 {...fade} className="mb-12 flex items-center gap-4 text-3xl font-bold text-white">
        <span className="font-mono text-xl text-brand-glow">/</span>{title}
        <span className="h-px flex-1 bg-white/10" />
      </motion.h2>
      {children}
    </section>
  );
}

export function About() {
  return (
    <Section id="about" title="About">
      <motion.p {...fade} className="max-w-3xl text-lg leading-relaxed text-slate-400">{profile.about}</motion.p>
    </Section>
  );
}

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s, i) => (
          <motion.div key={s.group} {...fade} transition={{ duration: 0.5, delay: i * 0.07 }} whileHover={{ y: -6 }}
            className="glass rounded-xl p-6 transition hover:border-brand/60">
            <h3 className="mb-4 font-semibold text-white">{s.group}</h3>
            <div className="flex flex-wrap gap-2">
              {s.items.map((t) => (
                <span key={t} className="rounded-md bg-brand/10 px-3 py-1 font-mono text-xs text-brand-glow">{t}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <motion.article key={p.title} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -8 }}
            className="glass flex flex-col rounded-xl p-6 transition hover:border-brand/60 hover:shadow-xl hover:shadow-brand/10">
            <h3 className="text-xl font-semibold text-white">{p.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{p.desc}</p>
            <ul className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-brand-glow">
              {p.tags.map((t) => <li key={t}>#{t}</li>)}
            </ul>
            <div className="mt-5 flex gap-4 text-sm">
              {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" className="hover:text-brand-glow">GitHub ↗</a>}
              {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="hover:text-brand-glow">Live ↗</a>}
            </div>
          </motion.article>
        ))}
      </div>
    </Section>
  );
}

export function Sites() {
  return (
    <Section id="sites" title="Hosted Websites">
      <div className="grid gap-6 md:grid-cols-2">
        {sites.map((s, i) => (
          <motion.div key={s.url} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }} className="glass overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="font-semibold text-white">{s.name}</p>
                <p className="text-xs text-slate-500">{s.note}</p>
              </div>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-brand/15 px-3 py-1.5 text-xs text-brand-glow hover:bg-brand/25">Visit ↗</a>
            </div>
            {/* Live preview. Some sites block iframes; the Visit button always works. */}
            <iframe src={s.url} title={`${s.name} preview`} loading="lazy" sandbox="allow-scripts allow-same-origin"
              className="pointer-events-none h-64 w-full bg-white/5" />
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
