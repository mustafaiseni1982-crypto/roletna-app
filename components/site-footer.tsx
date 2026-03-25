import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="glass-panel-subtle border-t border-white/[0.14] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg font-semibold text-white">
            {site.name}
          </p>
          <p className="mt-1 text-sm text-ink-200">{site.address}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-200">
          <a href={`mailto:${site.email}`} className="link-polish hover:-translate-y-px hover:text-white">
            {site.email}
          </a>
          <a href={`tel:${site.phoneTel}`} className="link-polish hover:-translate-y-px hover:text-white">
            {site.phoneDisplay}
          </a>
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-polish hover:-translate-y-px hover:text-white"
          >
            www.aluset.mk
          </a>
        </div>
        <div className="flex gap-4 text-sm">
          <Link href="#kalkulator" className="text-ink-200 transition-colors duration-300 hover:text-white">
            Kalkulator
          </Link>
          <Link href="#kontakt" className="text-ink-200 transition-colors duration-300 hover:text-white">
            Kontakt
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl text-center text-xs text-ink-300/80">
        © {new Date().getFullYear()} {site.name}. Të gjitha të drejtat e rezervuara.
      </p>
      <p className="mx-auto mt-3 max-w-6xl text-center text-xs text-ink-300/80">
        <a
          href={site.creditUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-white"
        >
          {site.creditLine}
        </a>
      </p>
    </footer>
  );
}
