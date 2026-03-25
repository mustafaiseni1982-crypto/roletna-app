import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { jsPDF } from "jspdf";
import { getClientFirestore } from "@/lib/firebase-client";

export type ProductType = "roletna" | "rrjete";
export type OfferColor = "e bardhë" | "silver" | "antracid";

export type OfferInput = {
  product: ProductType;
  color: OfferColor;
  width: number;
  height: number;
  customerMessage: string;
};

export type OfferRecord = {
  offerId: string;
  product: ProductType;
  color: OfferColor;
  width: number;
  height: number;
  area: number;
  pricePerM2: number;
  total: number;
  customerMessage: string;
};

const PRICE_PER_M2: Record<OfferColor, number> = {
  "e bardhë": 30,
  silver: 31,
  antracid: 32,
};

function datePartForId(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export function generateOfferId(now = new Date()): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ALUSET-${datePartForId(now)}-${random}`;
}

export function generateOffer(input: OfferInput): OfferRecord {
  const widthM = input.width / 100;
  const heightM = input.height / 100;
  const rawArea = widthM * heightM;
  const area = rawArea > 0 && rawArea < 1 ? 1 : rawArea;
  const pricePerM2 = PRICE_PER_M2[input.color];
  const total = area * pricePerM2;

  return {
    offerId: generateOfferId(),
    product: input.product,
    color: input.color,
    width: input.width,
    height: input.height,
    area,
    pricePerM2,
    total,
    customerMessage: input.customerMessage,
  };
}

export async function saveOffer(offer: OfferRecord): Promise<void> {
  const db = getClientFirestore();
  await addDoc(collection(db, "offers"), {
    ...offer,
    createdAt: serverTimestamp(),
  });
}

function f(value: number): string {
  return new Intl.NumberFormat("sq-AL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function generatePDF(offer: OfferRecord): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const blue = [21, 101, 192] as const;
  const dark = [20, 31, 51] as const;

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, 297, "F");
  doc.setFillColor(blue[0], blue[1], blue[2]);
  doc.rect(0, 0, 210, 26, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text("ALUSET", 14, 16);

  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("📄 OFERTË – ALUSET", 14, 40);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`ID: ${offer.offerId}`, 14, 48);

  const rows = [
    ["Produkti", offer.product],
    ["Ngjyra", offer.color],
    ["Përmasat", `${offer.width} x ${offer.height} cm`],
    ["Sipërfaqja", `${f(offer.area)} m²`],
    ["Çmimi", `${f(offer.pricePerM2)} €/m²`],
    ["💰 TOTALI", `${f(offer.total)} €`],
  ] as const;

  let y = 62;
  rows.forEach(([k, v]) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${k}:`, 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(v, 64, y);
    y += 10;
  });

  doc.setDrawColor(224, 234, 247);
  doc.line(14, 266, 196, 266);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text("📞 +389 75 333 024", 14, 276);
  doc.text("🌐 www.aluset.mk", 14, 284);
  doc.save(`oferta-${offer.offerId}.pdf`);
}

export function sendWhatsApp(offer: OfferRecord): void {
  const message = [
    "📄 OFERTË – ALUSET",
    `ID: ${offer.offerId}`,
    "",
    `Produkti: ${offer.product}`,
    `Ngjyra: ${offer.color}`,
    `Përmasat: ${offer.width} x ${offer.height} cm`,
    "",
    `💰 TOTALI: ${f(offer.total)} €`,
    "",
    "Dua ta konfirmoj këtë porosi.",
  ].join("\n");
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/38975333024?text=${encoded}`;
  window.open(url, "_blank");
}

