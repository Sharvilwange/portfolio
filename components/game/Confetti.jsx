"use client";
/**
 * components/game/Confetti.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Tiny canvas-based confetti burst. Zero external dependencies.
 * Call trigger() (exposed via forwardRef) to fire a burst.
 * Respects prefers-reduced-motion by not drawing anything.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useRef, useImperativeHandle, forwardRef, useEffect } from "react";

const COLORS = ["#3b82f6", "#60a5fa", "#22c55e", "#f59e0b", "#f87171", "#a78bfa", "#fff"];

function rand(min, max) { return Math.random() * (max - min) + min; }

class Particle {
  constructor(x, y, reduced) {
    this.x    = x;
    this.y    = y;
    this.vx   = rand(-6, 6);
    this.vy   = rand(-14, -4);
    this.gravity = 0.4;
    this.alpha   = 1;
    this.color   = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.size    = rand(5, 10);
    this.rotation = rand(0, Math.PI * 2);
    this.rotSpeed = rand(-0.15, 0.15);
    this.reduced  = reduced;
  }

  update() {
    this.vy += this.gravity;
    this.x  += this.vx;
    this.y  += this.vy;
    this.alpha    -= 0.018;
    this.rotation += this.rotSpeed;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle   = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
    ctx.restore();
  }

  get dead() { return this.alpha <= 0 || this.y > window.innerHeight + 50; }
}

const Confetti = forwardRef(function Confetti(_, ref) {
  const canvasRef   = useRef(null);
  const particles   = useRef([]);
  const rafRef      = useRef(null);
  const reducedRef  = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function animate() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.current.forEach((p) => { p.update(); p.draw(ctx); });
    particles.current = particles.current.filter((p) => !p.dead);
    if (particles.current.length > 0) {
      rafRef.current = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  useImperativeHandle(ref, () => ({
    trigger(x, y, count = 80) {
      if (reducedRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      const cx = x ?? canvas.width  / 2;
      const cy = y ?? canvas.height / 3;
      for (let i = 0; i < count; i++) {
        particles.current.push(new Particle(cx, cy, reducedRef.current));
      }
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animate);
    },
  }));

  // Resize canvas on window resize
  useEffect(() => {
    const onResize = () => {
      if (!canvasRef.current) return;
      canvasRef.current.width  = window.innerWidth;
      canvasRef.current.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[400]"
      aria-hidden="true"
    />
  );
});

export default Confetti;
