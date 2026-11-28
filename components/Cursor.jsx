"use client";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 180, damping: 22, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 180, damping: 22, mass: 0.6 });
  const [active, setActive] = useState(false);
  const [down, setDown] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setActive(!!e.target.closest("a, button, input, textarea, [data-hover]"));
    };
    const dn = () => setDown(true);
    const up = () => setDown(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mousedown", dn);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", dn);
      window.removeEventListener("mouseup", up);
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      {/* trailing blue glow ring */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] rounded-full border border-brand-glow/70 mix-blend-screen"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%", boxShadow: "0 0 24px 4px rgba(59,130,246,.45)" }}
        animate={{ width: active ? 64 : 36, height: active ? 64 : 36, scale: down ? 0.8 : 1, backgroundColor: active ? "rgba(59,130,246,.18)" : "rgba(59,130,246,0)" }}
        transition={{ type: "spring", stiffness: 250, damping: 20 }}
      />
      {/* exact-position blue dot */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[101] h-2 w-2 rounded-full bg-brand-glow"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      />
    </>
  );
}
