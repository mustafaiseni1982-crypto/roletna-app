/**
 * Të dhëna të centralizuara të biznesit — përditëso vetëm këtu.
 */
export const site = {
  name: "ALUSET",
  /** Fjalë për header (dy ngjyra, njëjtë strukturë vizuale si më parë) */
  brandWordmark: { lead: "ALU", accent: "SET" } as const,
  tagline: "Roletna alumini premium",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aluset.mk",
  email: "info@aluset.mk",
  phoneDisplay: "+389 75 333 024",
  phoneTel: "+38975333024",
  /** WhatsApp: vetëm shifra, pa + */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "38975333024",
  address: "Rruga Ferid Bajram 8a, Shkup, R. Maqedonisë",
  streetAddress: "Rruga Ferid Bajram 8a",
  addressLocality: "Shkup",
  addressCountry: "MK",
  /** SEO / Open Graph */
  seoDescription:
    "ALUSET — roletna alumini premium në Shkup: të bardha, argjend, antracit; manuale dhe me motor. Ofertë e shpejtë, matje profesionale. www.aluset.mk",
  seoKeywords: [
    "ALUSET",
    "roletna alumini",
    "aluminum roller shutters",
    "Shkup",
    "Maqedonia e Veriut",
    "roletna",
    "motorized shutters",
  ] as const,
  /** Footer / kredit */
  creditLine: "Këtë webfaqe e ka krijuar juej.dev",
  creditUrl: "https://juej.dev",
} as const;

export function whatsappHref(prefill?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  if (!prefill) return base;
  const text = encodeURIComponent(prefill);
  return `${base}?text=${text}`;
}
