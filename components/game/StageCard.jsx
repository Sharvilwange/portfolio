"use client";
/**
 * components/game/StageCard.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Animated modal that appears when the player unlocks a new portfolio zone.
 * Renders real portfolio content from data/portfolio.js and provides a
 * "Jump to section" button.
 * Also doubles as the event card for snakes / ladders / chaos.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { motion, AnimatePresence } from "framer-motion";
import { profile, skills, projects, sites } from "@/data/portfolio";
import { SNAKES, LADDERS } from "@/data/game";

// ─── Zone content renderers ───────────────────────────────────────────────────
function AboutPreview() {
  return (
    <p className="text-sm leading-relaxed text-slate-300">{profile.about}</p>
  );
}

function SkillsPreview() {
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.flatMap((g) => g.items).map((item) => (
        <span
          key={item}
          className="rounded bg-brand/15 px-2 py-0.5 font-mono text-xs text-brand-glow"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function ProjectsPreview() {
  const p = projects[0];
  if (!p) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <p className="font-semibold text-white">{p.title}</p>
      <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {p.tags.map((t) => (
          <span key={t} className="rounded bg-brand/10 px-1.5 py-0.5 font-mono text-xs text-brand-glow">#{t}</span>
        ))}
      </div>
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noopener noreferrer"
          className="mt-2 inline-block text-xs text-brand-glow hover:underline">
          GitHub ↗
        </a>
      )}
    </div>
  );
}

function SitesPreview() {
  return (
    <div className="space-y-2">
      {sites.map((s) => (
        <div key={s.url} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
          <div>
            <p className="text-sm font-medium text-white">{s.name}</p>
            <p className="text-xs text-slate-500">{s.note}</p>
          </div>
          <a href={s.url} target="_blank" rel="noopener noreferrer"
            className="rounded bg-brand/15 px-2.5 py-1 text-xs text-brand-glow hover:bg-brand/25">
            Visit ↗
          </a>
        </div>
      ))}
    </div>
  );
}

function ContactPreview() {
  return (
    <div className="space-y-1 text-sm text-slate-300">
      <p>📧 <a href={`mailto:${profile.email}`} className="text-brand-glow hover:underline">{profile.email}</a></p>
      <p>🐙 <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-brand-glow hover:underline">GitHub</a></p>
      <p>💼 <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="text-brand-glow hover:underline">LinkedIn</a></p>
    </div>
  );
}

const ZONE_PREVIEWS = { about: AboutPreview, skills: SkillsPreview, projects: ProjectsPreview, sites: SitesPreview, contact: ContactPreview };

// ─── Event card (snake / ladder / chaos) ─────────────────────────────────────
function EventContent({ event }) {
  if (!event) return null;

  if (event.type === "snake") {
    const s = event.data;
    return (
      <div className="text-center">
        <div className="mb-2 text-5xl">{s.emoji}</div>
        <p className="font-mono text-lg font-bold text-red-400">{s.label}</p>
        <p className="mt-1 text-sm text-slate-400">Slid from {s.from} → {s.to} 😱</p>
      </div>
    );
  }

  if (event.type === "ladder") {
    const l = event.data;
    return (
      <div className="text-center">
        <div className="mb-2 text-5xl">{l.emoji}</div>
        <p className="font-mono text-lg font-bold text-green-400">{l.label}</p>
        <p className="mt-1 text-sm text-slate-400">Climbed from {l.from} → {l.to} 🚀</p>
      </div>
    );
  }

  if (event.type === "chaos") {
    return (
      <div className="text-center">
        <div className="mb-2 text-5xl">🐒</div>
        <p className="font-mono text-lg font-bold text-yellow-400">Chaos Monkey!</p>
        <p className="mt-1 text-sm text-slate-400">
          {event.chaosType === "swap" ? "Positions swapped with opponent!" : "Bonus roll incoming!"}
        </p>
      </div>
    );
  }

  return null;
}

// ─── Main StageCard ───────────────────────────────────────────────────────────
export default function StageCard({ visible, event, onClose }) {
  const isZone  = event?.type === "zone";
  const zone    = isZone ? event.data : null;
  const Preview = zone ? ZONE_PREVIEWS[zone.id] : null;

  const bgColor = {
    snake:  "border-red-500/40  bg-red-950/60",
    ladder: "border-green-500/40 bg-green-950/60",
    chaos:  "border-yellow-500/40 bg-yellow-950/60",
    zone:   "border-brand/40 bg-panel/80",
  }[event?.type] ?? "border-brand/40 bg-panel/80";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Card */}
          <motion.div
            className={`relative z-10 w-full max-w-sm rounded-2xl border p-6 shadow-2xl ${bgColor}`}
            initial={{ scale: 0.8, y: 40, opacity: 0 }}
            animate={{ scale: 1,   y: 0,  opacity: 1 }}
            exit={{   scale: 0.8, y: 40,  opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            {isZone && zone ? (
              <>
                <div className="mb-1 font-mono text-xs text-brand-glow/70">Zone Unlocked 🔓</div>
                <h3 className="mb-4 text-xl font-bold text-white">{zone.label}</h3>
                {Preview && <Preview />}
                <div className="mt-5 flex gap-3">
                  <a
                    href={`#${zone.sectionId}`}
                    onClick={onClose}
                    className="flex-1 rounded-lg bg-brand py-2 text-center text-sm font-medium text-white transition hover:bg-brand-glow"
                  >
                    Jump to full section ↓
                  </a>
                  <button
                    onClick={onClose}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-white/30"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <EventContent event={event} />
                <button
                  onClick={onClose}
                  className="mt-5 w-full rounded-lg border border-white/10 py-2 text-sm text-slate-300 transition hover:border-white/30"
                >
                  Continue
                </button>
              </>
            )}

            {/* Close X */}
            <button
              onClick={onClose}
              aria-label="Close card"
              className="absolute right-3 top-3 text-slate-500 hover:text-white"
            >✕</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
