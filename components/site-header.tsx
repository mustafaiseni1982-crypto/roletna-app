"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AnimatedImage } from "@/components/animated-image";

const nav = [
  { href: "#hero", label: "Ballina" },
  { href: "#products", label: "Produkte" },
  { href: "#kalkulator", label: "Kalkulator" },
  { href: "#kontakt", label: "Kontakt" },
  { href: "#galeri", label: "Galeri" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "glass-panel-subtle sticky top-0 z-50 border-b border-white/[0.12] transition-all duration-300",
        scrolled
          ? "border-white/[0.2] shadow-[0_12px_26px_rgba(4,12,28,0.36)]"
          : "shadow-[0_4px_14px_rgba(4,12,28,0.16)]",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="#hero"
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <AnimatedImage
            src="/images/logo.png"
            alt=""
            width={36}
            height={36}
            priority
            hoverScale={1.05}
            revealDelay={0}
            containerClassName="rounded-lg"
          />
          <span className="font-display text-lg font-semibold tracking-tight">
            {site.brandWordmark.lead}
            <span className="text-accent">{site.brandWordmark.accent}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Kryesore">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="link-polish rounded-lg px-3 py-2 text-sm text-ink-100 transition-all duration-300 hover:-translate-y-px hover:bg-white/[0.1] hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${site.phoneTel}`}
            className="glass-panel-subtle hidden rounded-full border border-white/15 px-4 py-2 text-sm text-ink-50 transition-all duration-300 hover:border-cyan-200/40 hover:text-white sm:inline-flex"
          >
            {site.phoneDisplay}
          </a>
          <button
            type="button"
            className={cn(
              "glass-panel-subtle flex h-10 w-10 flex-col items-center justify-center gap-1 rounded-lg border border-white/15 md:hidden",
              open && "bg-white/[0.12]",
            )}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-panel-subtle overflow-hidden border-t border-white/[0.1] md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-ink-50 transition-all duration-300 hover:bg-white/[0.12]"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={`tel:${site.phoneTel}`}
                className="px-3 py-3 text-accent"
              >
                {site.phoneDisplay}
              </a>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
