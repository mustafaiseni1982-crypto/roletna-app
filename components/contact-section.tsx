"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/site";

export function ContactSection() {
  const reduceMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">(
    "idle",
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message }),
      });
      if (!res.ok) throw new Error();
      setStatus("ok");
      setName("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("err");
    }
  }

  return (
    <section
      id="kontakt"
      className="section-reveal border-t border-white/[0.06] px-4 py-24 sm:px-6 lg:px-8 [content-visibility:auto] [contain-intrinsic-size:1px_820px]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-display text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Kontakt
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Na shkruani — përgjigjemi shpejt
          </h2>
          <p className="mt-4 text-ink-200">
            Ose na telefononi në{" "}
            <a
              href={`tel:${site.phoneTel}`}
              className="text-accent hover:text-accent-glow"
            >
              {site.phoneDisplay}
            </a>
            .
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: reduceMotion ? 0 : 0.55 }}
          onSubmit={onSubmit}
          className="glass-panel mx-auto mt-12 max-w-xl rounded-3xl p-6 sm:p-8"
        >
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-300">
              Emri
            </span>
            <input
              required
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.1] px-4 py-3 text-white outline-none transition-all duration-300 focus:border-cyan-200/45"
            />
          </label>
          <label className="mt-5 block">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-300">
              Telefoni
            </span>
            <input
              required
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.1] px-4 py-3 text-white outline-none transition-all duration-300 focus:border-cyan-200/45"
            />
          </label>
          <label className="mt-5 block">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-300">
              Mesazhi
            </span>
            <textarea
              required
              name="message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-white/[0.1] px-4 py-3 text-white outline-none transition-all duration-300 focus:border-cyan-200/45"
            />
          </label>
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn-primary-premium mt-8 w-full rounded-full py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "sending" ? "Duke dërguar…" : "Dërgo kërkesën"}
          </button>
          {status === "ok" ? (
            <p className="mt-4 text-center text-sm text-emerald-400/90">
              Faleminderit — mesazhi u regjistrua. Do t&apos;ju kontaktojmë së
              shpejti.
            </p>
          ) : null}
          {status === "err" ? (
            <p className="mt-4 text-center text-sm text-red-400/90">
              Pati një problem. Provoni WhatsApp ose telefoninë.
            </p>
          ) : null}
        </motion.form>
      </div>
    </section>
  );
}
