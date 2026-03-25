"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AnimatedImage } from "@/components/animated-image";

const items = [
  {
    src: "/images/gallery-garage.png",
    alt: "Montim roletnash në garazh",
    title: "Rezidencë · garazh",
    caption: "Profil i fshehur, përdorim i qetë.",
  },
  {
    src: "/images/hero-luxury-home.png",
    alt: "Fasadë moderne me roletna",
    title: "Vilë moderne",
    caption: "Harmoni me linjat arkitektonike.",
  },
  {
    src: "/images/product-motorized.png",
    alt: "Sistem me motor",
    title: "Motor · integrim smart",
    caption: "Komandë e përshtatshme për familjen.",
  },
];

export function GallerySection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="galeri"
      className="section-reveal border-t border-white/[0.06] px-4 py-24 sm:px-6 lg:px-8 [content-visibility:auto] [contain-intrinsic-size:1px_920px]"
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
            Projekte
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Punë reale, të kryera nga ekipi ynë
          </h2>
          <p className="mt-4 text-ink-200">
            Pamje nga montimet — cilësi aluminiumi dhe përfundim i rregullt.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {items.map((item, i) => (
            <motion.figure
              key={item.src}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: reduceMotion ? 0 : 0.45,
                delay: reduceMotion ? 0 : i * 0.07,
              }}
              className="group overflow-hidden rounded-2xl glass-panel ring-1 ring-white/[0.1] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(72,167,255,0.22)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <AnimatedImage
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  revealDelay={i * 0.05}
                  hoverScale={1.05}
                  parallax
                  parallaxDistance={6}
                  containerClassName="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081525]/70 via-[#0a1d32]/15 to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-85" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="font-display text-sm font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-ink-200">{item.caption}</p>
                </figcaption>
              </div>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
