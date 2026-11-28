"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { profile } from "@/data/portfolio";

export default function Contact() {
  const form = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
        form.current,
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY }
      );
      setStatus("sent");
      form.current.reset();
    } catch {
      setStatus("error");
    }
  };

  const field = "w-full rounded-lg border border-white/10 bg-ink/60 px-4 py-3 outline-none transition focus:border-brand-glow focus:ring-2 focus:ring-brand/30";

  return (
    <section id="contact" className="mx-auto max-w-3xl px-5 py-24">
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
        <h2 className="text-center text-3xl font-bold text-white">Get in touch</h2>
        <p className="mt-3 text-center text-slate-400">Open to DevOps internships and collaborations.</p>
        <form ref={form} onSubmit={onSubmit} className="glass mt-10 space-y-4 rounded-xl p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="from_name" required placeholder="Your name" aria-label="Your name" className={field} />
            <input name="reply_to" type="email" required placeholder="Your email" aria-label="Your email" className={field} />
          </div>
          <input name="subject" required placeholder="Subject" aria-label="Subject" className={field} />
          <textarea name="message" required rows={5} placeholder="Message" aria-label="Message" className={field} />
          <button disabled={status === "sending"} className="w-full rounded-lg bg-brand py-3 font-medium text-white shadow-lg shadow-brand/30 transition hover:bg-brand-glow disabled:opacity-60">
            {status === "sending" ? "Sending..." : "Send message"}
          </button>
          <p role="status" aria-live="polite" className="text-center text-sm">
            {status === "sent" && <span className="text-emerald-400">Message sent. Thank you!</span>}
            {status === "error" && <span className="text-red-400">Something went wrong. Email me at {profile.email}.</span>}
          </p>
        </form>
      </motion.div>
    </section>
  );
}
