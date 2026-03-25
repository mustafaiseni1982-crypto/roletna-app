"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AnimatedImage } from "@/components/animated-image";

const products = [
  {
    id: "white",
    title: "E bardhë",
    desc: "Reflekton dritën, përshtatet me fasadën moderne dhe pamjen minimale.",
    img: "/images/product-white.png",
    swatch: "bg-white",
  },
  {
    id: "silver",
    title: "Argjend (silver)",
    desc: "Finish metalik premium — ekuilibër midis klasikut dhe teknologjisë.",
    img: null as string | null,
    swatch: "bg-gradient-to-br from-gray-300 via-gray-100 to-gray-500",
  },
  {
    id: "anthracite",
    title: "Antracit",
    desc: "Thellësi elegante, kontrast i fortë për xhprofil dhe dritare të mëdha.",
    img: "/images/product-anthracite.png",
    swatch: "bg-[#3d4349]",
  },
];

export function ProductShowcase() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="products"
      className="section-reveal border-t border-white/[0.06] px-4 py-24 sm:px-6 lg:px-8 [content-visibility:auto] [contain-intrinsic-size:1px_900px]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
          className="max-w-2xl"
        >
          <p className="font-display text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Produktet
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Tre finish-e që mbajnë garancinë vizuale
          </h2>
          <p className="mt-4 text-ink-200">
            Profil alumini, ngjyra të qëndrueshme ndaj motit dhe aksesorë të
            cilësisë së parë për përdorim ditor.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {products.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: reduceMotion ? 0 : 0.45,
                delay: reduceMotion ? 0 : i * 0.08,
              }}
              className="glass-panel group flex flex-col overflow-hidden rounded-2xl ring-1 ring-white/[0.1] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-200/35 hover:shadow-[0_20px_44px_rgba(72,167,255,0.24)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-b from-ink-900 to-ink-950">
                {p.img ? (
                  <AnimatedImage
                    src={p.img}
                    alt={p.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    revealDelay={i * 0.04}
                    hoverScale={1.04}
                    containerClassName="h-full w-full"
                  />
                ) : (
                  <div className="absolute inset-0 bg-silver-foil opacity-90" />
                )}
                <div
                  className={`absolute left-4 top-4 h-3 w-3 rounded-full ring-2 ring-black/20 ${p.swatch}`}
                  title={p.title}
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  {p.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-200">
                  {p.desc}
                </p>
                <a
                  href="#kalkulator"
                  className="link-polish mt-6 inline-flex text-sm font-medium text-accent hover:translate-x-0.5 hover:text-accent-glow"
                >
                  Zgjidh në kalkulator →
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
