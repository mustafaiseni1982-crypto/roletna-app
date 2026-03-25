"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { site, whatsappHref } from "@/lib/site";
import { AnimatedImage } from "@/components/animated-image";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="hero"
      className="relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(123,205,255,0.24),transparent)]" />

      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2 lg:items-center lg:gap-10">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
            className="mb-5 font-display text-xs font-medium uppercase tracking-[0.2em] text-accent"
          >
            {site.name} · {site.tagline}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.05 }}
            className="max-w-[13ch] font-display text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]"
          >
            Mbrojtje, komfort dhe dizajn{" "}
            <span className="text-gradient-luxe">industrial në një linjë</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.12 }}
            className="mt-7 max-w-[57ch] text-lg leading-[1.65] text-ink-200"
          >
            Sisteme alumini të porositura sipas matjeve: të bardha, argjend ose
            antracit — manuale ose me motor. Ofertë e shpejtë dhe montim profesional.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.18 }}
            className="mt-11 flex flex-wrap gap-3.5"
          >
            <Link
              href="#kalkulator"
              className="btn-primary-premium inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98]"
            >
              Llogarit çmimin
            </Link>
            <a
              href={whatsappHref(
                `Përshëndetje, dua ofertë për roletna alumini nga ${site.name}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-200/35 hover:bg-white/[0.14]"
            >
              WhatsApp
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.1 }}
          className="relative"
        >
          <div className="glass-panel relative overflow-hidden rounded-3xl p-2 shadow-glass-lg ring-1 ring-cyan-200/25">
            <div className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-cyan-300/18 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-blue-300/16 blur-3xl" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-900">
              <AnimatedImage
                src="/images/hero-luxury-home.png"
                alt="Shtëpi moderne me roletna alumini"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                parallax
                hoverScale={1.05}
                revealDelay={0.1}
                hoverLift={-4}
                containerClassName="h-full w-full rounded-2xl"
                imageClassName="saturate-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081525]/45 via-transparent to-transparent" />
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/20" />
          </div>
          <div
            className="glass-panel-subtle absolute -bottom-6 -right-4 hidden max-w-[214px] rounded-2xl border border-white/16 px-4 py-4 text-xs text-ink-100 shadow-[0_16px_32px_rgba(2,10,24,0.3)] lg:block"
            aria-hidden
          >
            <p className="font-display text-[10px] uppercase tracking-[0.16em] text-accent">
              Verifikim në vend
            </p>
            <p className="mt-1.5 leading-relaxed text-ink-200">
              Matje + konsultim para porosisë
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
