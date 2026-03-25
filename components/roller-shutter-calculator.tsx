"use client";

import { useMemo, useState, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import {
  calculateRollerQuoteFromCm,
  validateDimensionsCm,
  MOTOR_SURCHARGE_EUR,
  type ShutterColor,
  type DriveType,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { site, whatsappHref } from "@/lib/site";

const colors: {
  id: ShutterColor;
  label: string;
  swatch: string;
  ring: string;
}[] = [
  {
    id: "white",
    label: "E bardhë",
    swatch: "bg-white",
    ring: "ring-white/40",
  },
  {
    id: "silver",
    label: "Argjend",
    swatch: "bg-gradient-to-br from-[#d4d8dc] via-[#f2f4f6] to-[#9aa1a8]",
    ring: "ring-cyan-200/35",
  },
  {
    id: "anthracite",
    label: "Antracit",
    swatch: "bg-[#3a3f46]",
    ring: "ring-white/25",
  },
];

const drives: { id: DriveType; label: string; sub: string }[] = [
  { id: "manual", label: "Manuale", sub: "Komandë klasike" },
  { id: "motorized", label: "Me motor", sub: `+€${MOTOR_SURCHARGE_EUR}` },
];

function IconRuler({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M4 7h16v10H4V7z" strokeLinecap="round" />
      <path d="M8 7v3M12 7v3M16 7v3" strokeLinecap="round" />
    </svg>
  );
}

function IconPalette({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" strokeLinecap="round" />
    </svg>
  );
}

function IconZap({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M13 2L3 14h8l-2 8 10-12h-8l2-8z" />
    </svg>
  );
}

function formatEur(n: number) {
  return n.toLocaleString("sq-AL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function RollerShutterCalculator() {
  const reduceMotion = useReducedMotion();
  const [widthCm, setWidthCm] = useState("200");
  const [heightCm, setHeightCm] = useState("220");
  const [color, setColor] = useState<ShutterColor>("white");
  const [drive, setDrive] = useState<DriveType>("manual");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "sending" | "ok" | "err"
  >("idle");

  const w = parseFloat(widthCm.replace(",", "."));
  const h = parseFloat(heightCm.replace(",", "."));
  const dimValidation = validateDimensionsCm(w, h);
  const dimsOk = dimValidation.ok;

  const quote = useMemo(() => {
    if (!dimsOk) return null;
    return calculateRollerQuoteFromCm(w, h, color, drive);
  }, [w, h, color, drive, dimsOk]);

  const colorMeta = colors.find((c) => c.id === color)!;

  const waBody = useCallback(() => {
    const lines = [
      `Kërkesë oferte — ${site.name}`,
      `Gjerësia: ${widthCm} cm`,
      `Lartësia: ${heightCm} cm`,
      `Ngjyra: ${colorMeta.label}`,
      `Lloji: ${drives.find((d) => d.id === drive)?.label}`,
    ];
    if (quote) {
      lines.push(`Sipërfaqja: ${quote.rawAreaM2} m²`);
      lines.push(`Total (vlerësim): €${formatEur(quote.total)}`);
    }
    if (name.trim()) lines.push(`Emri: ${name.trim()}`);
    if (phone.trim()) lines.push(`Telefoni: ${phone.trim()}`);
    if (message.trim()) lines.push(`Mesazh: ${message.trim()}`);
    return lines.join("\n");
  }, [widthCm, heightCm, colorMeta.label, drive, quote, name, phone, message]);

  async function handleOfferSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!dimsOk || !quote) return;
    if (!name.trim() || !phone.trim()) return;

    const summary = [
      `Gjerësia: ${widthCm} cm, Lartësia: ${heightCm} cm`,
      `Ngjyra: ${colorMeta.label}, Lloji: ${drives.find((d) => d.id === drive)?.label}`,
      `Sipërfaqja: ${quote.rawAreaM2} m²${quote.usesMinimumArea ? ` (llogaritje min. ${quote.billableAreaM2} m²)` : ""}`,
      `Çmimi bazë: €${formatEur(quote.basePrice)}`,
      `Shtesa motor: €${formatEur(quote.motorSurcharge)}`,
      `Total: €${formatEur(quote.total)}`,
      "Çmimet janë pa montim.",
    ].join("\n");

    const fullMessage = message.trim()
      ? `${message.trim()}\n\n—\n${summary}`
      : summary;

    setSubmitStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: fullMessage,
        }),
      });
      if (!res.ok) throw new Error();
      setSubmitStatus("ok");
      setTimeout(() => setSubmitStatus("idle"), 5000);
    } catch {
      setSubmitStatus("err");
    }
  }

  const nameErr = touched && !name.trim();
  const phoneErr = touched && !phone.trim();

  return (
    <section
      id="kalkulator"
      className="section-reveal border-t border-white/[0.1] px-4 py-24 sm:px-6 lg:px-8 [content-visibility:auto] [contain-intrinsic-size:1px_1100px]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
          className="max-w-2xl"
        >
          <p className="font-display text-xs font-medium uppercase tracking-[0.2em] text-cyan-200/90">
            Kalkulator
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Konfiguro roletnën tuaj
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-200">
            Zgjidhni dimensionet, ngjyrën dhe opsionin e dëshiruar për të parë
            menjëherë një vlerësim të çmimit.
          </p>
        </motion.div>

        <form
          noValidate
          onSubmit={handleOfferSubmit}
          className="mt-14 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-10"
        >
          {/* Left: configuration */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
            className="glass-panel space-y-10 rounded-[1.75rem] p-6 sm:p-8 lg:rounded-[2rem]"
          >
            {/* Dimensions */}
            <div>
              <div className="mb-4 flex items-center gap-2 text-ink-100">
                <IconRuler className="h-5 w-5 text-cyan-200/80" />
                <span className="text-sm font-medium tracking-wide">
                  Dimensionet
                </span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="calc-width"
                    className="text-xs font-medium uppercase tracking-wider text-ink-300"
                  >
                    Gjerësia (cm)
                  </label>
                  <input
                    id="calc-width"
                    inputMode="decimal"
                    value={widthCm}
                    onChange={(e) => setWidthCm(e.target.value)}
                    onBlur={() => setTouched(true)}
                    className={cn(
                      "mt-2 w-full rounded-2xl border bg-white/[0.08] px-4 py-3.5 text-white outline-none transition-all duration-300 placeholder:text-ink-500 focus:ring-2",
                      dimValidation.widthError
                        ? "border-red-400/50 focus:border-red-400/60 focus:ring-red-400/20"
                        : "border-white/15 focus:border-cyan-300/45 focus:ring-cyan-400/15",
                    )}
                    aria-invalid={!!dimValidation.widthError}
                    aria-describedby={
                      dimValidation.widthError ? "err-w" : undefined
                    }
                  />
                  {dimValidation.widthError ? (
                    <p id="err-w" className="mt-2 text-sm text-red-300/90">
                      {dimValidation.widthError}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label
                    htmlFor="calc-height"
                    className="text-xs font-medium uppercase tracking-wider text-ink-300"
                  >
                    Lartësia (cm)
                  </label>
                  <input
                    id="calc-height"
                    inputMode="decimal"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    onBlur={() => setTouched(true)}
                    className={cn(
                      "mt-2 w-full rounded-2xl border bg-white/[0.08] px-4 py-3.5 text-white outline-none transition-all duration-300 placeholder:text-ink-500 focus:ring-2",
                      dimValidation.heightError
                        ? "border-red-400/50 focus:border-red-400/60 focus:ring-red-400/20"
                        : "border-white/15 focus:border-cyan-300/45 focus:ring-cyan-400/15",
                    )}
                    aria-invalid={!!dimValidation.heightError}
                    aria-describedby={
                      dimValidation.heightError ? "err-h" : undefined
                    }
                  />
                  {dimValidation.heightError ? (
                    <p id="err-h" className="mt-2 text-sm text-red-300/90">
                      {dimValidation.heightError}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Color — radio cards */}
            <div>
              <div className="mb-4 flex items-center gap-2 text-ink-100">
                <IconPalette className="h-5 w-5 text-cyan-200/80" />
                <span className="text-sm font-medium tracking-wide">
                  Ngjyra
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {colors.map((c) => {
                  const selected = color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-300",
                        selected
                          ? "border-cyan-300/45 bg-cyan-400/10 shadow-[0_0_24px_rgba(56,189,248,0.12)]"
                          : "border-white/12 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]",
                      )}
                    >
                      <span
                        className={cn(
                          "h-10 w-10 shrink-0 rounded-xl ring-2 ring-offset-2 ring-offset-[#0d1f35]",
                          c.swatch,
                          selected ? c.ring : "ring-transparent",
                        )}
                      />
                      <span className="font-medium text-white">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Operation — segmented */}
            <div>
              <div className="mb-4 flex items-center gap-2 text-ink-100">
                <IconZap className="h-5 w-5 text-cyan-200/80" />
                <span className="text-sm font-medium tracking-wide">
                  Lloji
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-1.5">
                {drives.map((d) => {
                  const selected = drive === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDrive(d.id)}
                      className={cn(
                        "relative rounded-xl px-4 py-3.5 text-left transition-all duration-300",
                        selected
                          ? "bg-white/[0.14] shadow-inner text-white"
                          : "text-ink-300 hover:text-ink-100",
                      )}
                    >
                      {selected ? (
                        <motion.span
                          layoutId="drive-pill"
                          className="absolute inset-0 rounded-xl border border-cyan-200/35 bg-gradient-to-br from-cyan-400/15 to-transparent"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 35,
                          }}
                        />
                      ) : null}
                      <span className="relative block font-semibold text-white">
                        {d.label}
                      </span>
                      <span className="relative mt-0.5 block text-xs text-ink-300">
                        {d.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preview strip */}
            <div className="glass-panel-subtle flex items-center justify-between gap-4 rounded-2xl border border-white/12 px-4 py-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-12 w-12 rounded-xl shadow-inner ring-2 ring-white/15",
                    colorMeta.swatch,
                  )}
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-400">
                    Parapamje
                  </p>
                  <p className="font-medium text-white">{colorMeta.label}</p>
                  <p className="text-sm text-ink-300">
                    {drives.find((d) => d.id === drive)?.label}
                  </p>
                </div>
              </div>
              <div className="hidden text-right text-xs text-ink-400 sm:block">
                {site.name}
              </div>
            </div>

            {/* Contact fields */}
            <div className="space-y-5 border-t border-white/10 pt-8">
              <p className="text-sm font-medium text-ink-200">
                Të dhëna për ofertë
              </p>
              <div>
                <label
                  htmlFor="calc-name"
                  className="text-xs font-medium uppercase tracking-wider text-ink-300"
                >
                  Emri
                </label>
                <input
                  id="calc-name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched(true)}
                  className={cn(
                    "mt-2 w-full rounded-2xl border bg-white/[0.08] px-4 py-3.5 text-white outline-none transition-all duration-300 focus:ring-2",
                    nameErr
                      ? "border-red-400/50 focus:ring-red-400/20"
                      : "border-white/15 focus:border-cyan-300/45 focus:ring-cyan-400/15",
                  )}
                />
                {nameErr ? (
                  <p className="mt-1.5 text-sm text-red-300/90">
                    Ju lutem shkruani emrin.
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor="calc-phone"
                  className="text-xs font-medium uppercase tracking-wider text-ink-300"
                >
                  Telefoni
                </label>
                <input
                  id="calc-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => setTouched(true)}
                  className={cn(
                    "mt-2 w-full rounded-2xl border bg-white/[0.08] px-4 py-3.5 text-white outline-none transition-all duration-300 focus:ring-2",
                    phoneErr
                      ? "border-red-400/50 focus:ring-red-400/20"
                      : "border-white/15 focus:border-cyan-300/45 focus:ring-cyan-400/15",
                  )}
                />
                {phoneErr ? (
                  <p className="mt-1.5 text-sm text-red-300/90">
                    Ju lutem shkruani telefonin.
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor="calc-msg"
                  className="text-xs font-medium uppercase tracking-wider text-ink-300"
                >
                  Mesazhi <span className="font-normal text-ink-500">(opsional)</span>
                </label>
                <textarea
                  id="calc-msg"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full resize-y rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-3.5 text-white outline-none transition-all duration-300 focus:border-cyan-300/45 focus:ring-2 focus:ring-cyan-400/15"
                />
              </div>
            </div>
          </motion.div>

          {/* Right: sticky summary */}
          <div className="lg:sticky lg:top-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: reduceMotion ? 0 : 0.5, delay: 0.05 }}
              className="glass-panel relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8 lg:rounded-[2rem] ring-1 ring-cyan-200/20"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-400/10 via-transparent to-blue-500/5" />

              <div className="relative">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-200/85">
                  Përmbledhje live
                </p>

                <dl className="mt-8 space-y-5 text-sm">
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                    <dt className="text-ink-300">Sipërfaqja</dt>
                    <dd className="text-right font-medium text-white">
                      {quote ? (
                        <>
                          <span className="font-display text-lg tabular-nums">
                            {quote.rawAreaM2.toLocaleString("sq-AL", {
                              minimumFractionDigits: 3,
                              maximumFractionDigits: 3,
                            })}{" "}
                            m²
                          </span>
                          {quote.usesMinimumArea ? (
                            <span className="mt-1 block text-xs font-normal text-ink-400">
                              Minimumi i llogaritjes: 1 m²
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-ink-500">—</span>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-300">Çmimi bazë</dt>
                    <dd className="font-display tabular-nums text-white">
                      {quote ? `€${formatEur(quote.basePrice)}` : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-300">Shtesa për motor</dt>
                    <dd className="font-display tabular-nums text-white">
                      {quote
                        ? `€${formatEur(quote.motorSurcharge)}`
                        : "—"}
                    </dd>
                  </div>
                </dl>

                <div className="relative mt-10 rounded-2xl border border-white/12 bg-white/[0.06] px-5 py-5">
                  <p className="text-xs uppercase tracking-wider text-ink-400">
                    Totali
                  </p>
                  <AnimatePresence mode="wait">
                    {quote ? (
                      <motion.p
                        key={quote.total}
                        initial={
                          reduceMotion
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: 6 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reduceMotion
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: -4 }
                        }
                        transition={{ duration: reduceMotion ? 0 : 0.22 }}
                        className="mt-2 font-display text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl"
                      >
                        €{formatEur(quote.total)}
                      </motion.p>
                    ) : (
                      <motion.p
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-2 font-display text-xl text-ink-400"
                      >
                        Plotësoni dimensionet
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <p className="relative mt-4 text-center text-xs leading-relaxed text-ink-400">
                  Çmimet janë pa montim.
                </p>

                <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={submitStatus === "sending" || !dimsOk}
                    className="btn-primary-premium flex-1 rounded-2xl py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02] disabled:pointer-events-none disabled:opacity-45"
                  >
                    {submitStatus === "sending"
                      ? "Duke dërguar…"
                      : "Kërko ofertë"}
                  </button>
                  <a
                    href={whatsappHref(waBody())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel inline-flex flex-1 items-center justify-center rounded-2xl border border-white/18 py-3.5 text-center text-sm font-semibold text-white transition-all duration-300 hover:border-cyan-200/35 hover:bg-white/[0.1]"
                  >
                    WhatsApp
                  </a>
                </div>

                {submitStatus === "ok" ? (
                  <p className="mt-4 text-center text-sm text-emerald-300/95">
                    Kërkesa u dërgua. Do t&apos;ju kontaktojmë së shpejti.
                  </p>
                ) : null}
                {submitStatus === "err" ? (
                  <p className="mt-4 text-center text-sm text-red-300/95">
                    Dështoi dërgimi. Provoni WhatsApp.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </div>
        </form>
      </div>
    </section>
  );
}
