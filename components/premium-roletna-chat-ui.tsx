"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CHAT_API_URL, buildAlusetSalesMessage } from "@/lib/chat-api";
import {
  OfferRecord,
  generateOffer,
  generatePDF,
  saveOffer,
  sendWhatsApp,
} from "@/lib/offer-system";
import { site } from "@/lib/site";

type ColorOption = "e bardhë" | "silver" | "antracid";
type TypeOption = "manuale" | "me motor";
type Step = "config" | "contact" | "done";

type OrderData = {
  width: string;
  height: string;
  color: ColorOption;
  type: TypeOption;
  name: string;
  phone: string;
};

type ChatMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
  time: string;
};

const PRICES: Record<ColorOption, number> = {
  "e bardhë": 30,
  silver: 31,
  antracid: 32,
};

const INITIAL_DATA: OrderData = {
  width: "120",
  height: "140",
  color: "antracid",
  type: "me motor",
  name: "",
  phone: "",
};

function formatTime() {
  return new Date().toLocaleTimeString("sq-AL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("sq-AL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getArea(width: string, height: string) {
  const w = Number(width) / 100;
  const h = Number(height) / 100;
  if (!w || !h || w < 0 || h < 0) return 0;
  return w * h;
}

export default function PremiumRoletnaChatUI() {
  const [step, setStep] = useState<Step>("config");
  const [data, setData] = useState<OrderData>(INITIAL_DATA);
  const [input, setInput] = useState("");
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isGeneratingOffer, setIsGeneratingOffer] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [offerSuccess, setOfferSuccess] = useState<string | null>(null);
  const [offerDbError, setOfferDbError] = useState<string | null>(null);
  const [latestMessageId, setLatestMessageId] = useState<number>(1);
  const [offerSnapshot, setOfferSnapshot] = useState<OfferRecord | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Mirë se erdhët te ALUSET. Unë ju ndihmoj të konfiguroni porosinë për roletna alumini. Vendosni përmasat, ngjyrën dhe llojin, pastaj unë llogaris ofertën orientuese.",
      time: formatTime(),
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoadingAi]);

  useEffect(() => {
    if (!latestMessageId) return;
    const timer = setTimeout(() => setLatestMessageId(0), 550);
    return () => clearTimeout(timer);
  }, [latestMessageId]);

  const calculation = useMemo(() => {
    const rawArea = getArea(data.width, data.height);
    const chargedArea = rawArea > 0 && rawArea < 1 ? 1 : rawArea;
    const unitPrice = PRICES[data.color];
    const basePrice = chargedArea * unitPrice;
    const motorSurcharge = data.type === "me motor" ? 40 : 0;
    const total = basePrice + motorSurcharge;

    return {
      rawArea,
      chargedArea,
      unitPrice,
      basePrice,
      motorSurcharge,
      total,
    };
  }, [data]);

  const quickActions = [
    "Llogarit ofertën",
    "E dua me motor",
    "Më kontaktoni",
    "WhatsApp porosi",
  ];

  function addMessage(role: ChatMessage["role"], text: string) {
    setMessages((prev) => {
      const nextId = prev.length + 1;
      setLatestMessageId(nextId);
      return [
        ...prev,
        {
          id: nextId,
          role,
          text,
          time: formatTime(),
        },
      ];
    });
  }

  async function askAi(history: ChatMessage[], overrideStep?: Step) {
    const context = [
      `Hapi aktual: ${overrideStep ?? step}`,
      `Të dhëna konfigurimi: gjerësi=${data.width}cm, lartësi=${data.height}cm, ngjyrë=${data.color}, lloj=${data.type}`,
      `Llogaritja aktuale: sipërfaqe=${formatPrice(calculation.rawArea)} m², total=${formatPrice(calculation.total)} EUR`,
      `Kontakt: emër=${data.name || "-"}, telefon=${data.phone || "-"}`,
      "Ruaj ton të shkurtër dhe profesional në shqip.",
    ].join("\n");

    setAiError(null);
    setIsLoadingAi(true);
    try {
      const prompt = buildAlusetSalesMessage(history, context);

      const res = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });
      const json = (await res.json()) as { reply?: string };
      if (!res.ok) {
        setAiError("Gabim në server");
        addMessage("assistant", "Gabim në server");
        return;
      }
      const reply =
        json.reply?.trim() ||
        "Ju faleminderit. Ju lutem vazhdoni me detajin tjetër të porosisë.";
      addMessage("assistant", reply);
    } catch {
      setAiError("Gabim në server");
      addMessage("assistant", "Gabim në server");
    } finally {
      setIsLoadingAi(false);
    }
  }

  function buildSummary() {
    return `Përmasa ${data.width} × ${data.height} cm, ngjyra ${data.color}, ${data.type}. Sipërfaqja e llogaritur: ${formatPrice(calculation.rawArea)} m². Totali orientues: ${formatPrice(calculation.total)} €.`;
  }

  function handleDownloadOfferPdf() {
    if (!offerSnapshot) return;
    try {
      generatePDF(offerSnapshot);
    } catch {
      addMessage("assistant", "Gabim në krijimin e PDF. Ju lutem provoni përsëri.");
    }
  }

  function handleWhatsAppShare() {
    if (!offerSnapshot) return;
    try {
      sendWhatsApp(offerSnapshot);
    } catch {
      addMessage(
        "assistant",
        "Nuk u hap WhatsApp automatikisht. Ju lutem provoni përsëri.",
      );
    }
  }

  async function handleGenerateOffer() {
    const width = Number(data.width);
    const height = Number(data.height);
    if (!width || !height || calculation.rawArea <= 0) {
      addMessage(
        "assistant",
        "Ju lutem vendosni gjerësinë dhe lartësinë e saktë në cm që të llogaris çmimin.",
      );
      return;
    }
    setIsGeneratingOffer(true);
    setOfferSuccess(null);
    setOfferDbError(null);

    const userMsg = {
      id: messages.length + 1,
      role: "user" as const,
      text: `${data.width} × ${data.height} cm, ${data.color}, ${data.type}`,
      time: formatTime(),
    };
    const assistantMsg = {
      id: messages.length + 2,
      role: "assistant" as const,
      text: `${buildSummary()} Ju lutem shkruani emrin dhe numrin e telefonit për të vazhduar me porosinë.`,
      time: formatTime(),
    };
    const nextHistory = [...messages, userMsg, assistantMsg];
    setMessages(nextHistory);
    setLatestMessageId(assistantMsg.id);
    const offer = generateOffer({
      product: "roletna",
      color: data.color,
      width,
      height,
      customerMessage: userMsg.text,
    });
    setOfferSnapshot(offer);
    try {
      await saveOffer(offer);
    } catch (error) {
      console.error("saveOffer failed", error);
      setOfferDbError("Oferta u krijua, por ruajtja në databazë dështoi.");
    }
    setOfferSuccess("Oferta u krijua me sukses ✅");
    setStep("contact");
    await askAi(nextHistory, "contact");
    setIsGeneratingOffer(false);
  }

  async function handleSendMessage() {
    const trimmed = input.trim();
    if (!trimmed || isLoadingAi) return;
    setInput("");

    const userMsg: ChatMessage = {
      id: messages.length + 1,
      role: "user",
      text: trimmed,
      time: formatTime(),
    };
    let nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLatestMessageId(userMsg.id);

    if (step === "contact") {
      const maybePhone = trimmed.match(/\+?\d[\d\s]{6,}/);
      if (!data.name) {
        setData((prev) => ({ ...prev, name: trimmed }));
      } else if (!data.phone && maybePhone) {
        setData((prev) => ({
          ...prev,
          phone: maybePhone[0].replace(/\s+/g, ""),
        }));
        setStep("done");
      }
    }

    await askAi(nextHistory);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(250,204,21,0.12),transparent_22%),linear-gradient(180deg,#071120_0%,#0a1730_45%,#071120_100%)] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-10 md:px-8">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="relative overflow-hidden rounded-[34px] border border-white/12 bg-white/[0.06] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-7">
            <div className="absolute -right-10 top-0 h-32 w-32 rounded-full bg-blue-500/15 blur-3xl" />
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur-xl">
              <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(74,222,128,0.9)]" />
              Konfigurator i porosisë
            </div>

            <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              Chat funksional premium për{" "}
              <span className="bg-gradient-to-r from-blue-300 via-white to-amber-200 bg-clip-text text-transparent">
                roletna ALUSET
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-white/70 md:text-lg">
              Vendos përmasat, ngjyrën dhe llojin. Në të djathtë klienti sheh bisedën, çmimin orientues dhe mund ta dërgojë porosinë direkt në WhatsApp.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl">
                <div className="text-sm text-white/60">Gjerësia (cm)</div>
                <input
                  value={data.width}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, width: e.target.value }))
                  }
                  className="mt-2 w-full bg-transparent text-2xl font-semibold outline-none placeholder:text-white/25"
                  placeholder="120"
                />
              </label>

              <label className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl">
                <div className="text-sm text-white/60">Lartësia (cm)</div>
                <input
                  value={data.height}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, height: e.target.value }))
                  }
                  className="mt-2 w-full bg-transparent text-2xl font-semibold outline-none placeholder:text-white/25"
                  placeholder="140"
                />
              </label>
            </div>

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl">
              <div className="text-sm text-white/60">Ngjyra</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["e bardhë", "silver", "antracid"] as ColorOption[]).map(
                  (color) => (
                    <button
                      key={color}
                      onClick={() => setData((prev) => ({ ...prev, color }))}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                        data.color === color
                          ? "border-blue-300/30 bg-gradient-to-r from-blue-500 to-sky-400 text-white shadow-[0_10px_30px_rgba(59,130,246,0.28)]"
                          : "border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]"
                      }`}
                    >
                      {color}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl">
              <div className="text-sm text-white/60">Lloji</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {(["manuale", "me motor"] as TypeOption[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setData((prev) => ({ ...prev, type }))}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      data.type === type
                        ? "border-blue-300/30 bg-gradient-to-br from-blue-500 to-sky-400 text-white shadow-[0_10px_30px_rgba(59,130,246,0.28)]"
                        : "border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]"
                    }`}
                  >
                    {type === "manuale" ? "Manuale" : "Me motor"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 rounded-[28px] border border-white/10 bg-black/10 p-4 md:grid-cols-2">
              <div>
                <div className="text-sm text-white/55">Sipërfaqja</div>
                <div className="mt-1 text-xl font-semibold">
                  {formatPrice(calculation.rawArea)} m²
                </div>
                {calculation.rawArea > 0 && calculation.rawArea < 1 ? (
                  <div className="mt-1 text-xs text-amber-300">
                    Llogaritet minimumi 1 m²
                  </div>
                ) : null}
              </div>
              <div>
                <div className="text-sm text-white/55">Totali orientues</div>
                <div className="mt-1 text-xl font-semibold text-blue-300">
                  {formatPrice(calculation.total)} €
                </div>
              </div>
              <div className="text-sm text-white/60">
                Çmimi bazë: {formatPrice(calculation.basePrice)} €
              </div>
              <div className="text-sm text-white/60">
                Shtesa për motor: {formatPrice(calculation.motorSurcharge)} €
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={handleGenerateOffer}
                disabled={isGeneratingOffer}
                className="rounded-2xl border border-blue-300/25 bg-gradient-to-r from-blue-500 to-sky-400 px-6 py-3 text-sm font-medium shadow-[0_10px_40px_rgba(59,130,246,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_48px_rgba(59,130,246,0.45)]"
              >
                {isGeneratingOffer ? "Duke krijuar ofertën..." : "Llogarit ofertën"}
              </button>
              <button
                onClick={handleDownloadOfferPdf}
                disabled={!offerSnapshot}
                className="rounded-2xl border border-blue-200/25 bg-white/10 px-6 py-3 text-sm font-medium text-white/90 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Shkarko PDF
              </button>
              <button
                onClick={handleWhatsAppShare}
                disabled={!offerSnapshot}
                className="rounded-2xl border border-emerald-300/30 bg-gradient-to-r from-emerald-500/85 to-green-500/80 px-6 py-3 text-sm font-medium text-white shadow-[0_10px_34px_rgba(34,197,94,0.35)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(34,197,94,0.45)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Dërgo në WhatsApp
              </button>
            </div>
            {offerSuccess ? (
              <div
                className="mt-4 rounded-2xl border border-emerald-300/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
                style={{ animation: "chatFadeIn 240ms ease-out" }}
              >
                {offerSuccess}
              </div>
            ) : null}
            {offerDbError ? (
              <div
                className="mt-3 rounded-2xl border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
                style={{ animation: "chatFadeIn 240ms ease-out" }}
              >
                {offerDbError}
              </div>
            ) : null}
            {offerSnapshot ? (
              <div
                className="mt-4 rounded-3xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-2xl"
                style={{ animation: "chatFadeIn 240ms ease-out" }}
              >
                <p className="text-sm font-semibold text-white">📄 OFERTË – ALUSET</p>
                <p className="mt-1 text-xs text-ink-300">ID: {offerSnapshot.offerId}</p>
                <div className="mt-3 space-y-1 text-sm text-ink-100">
                  <p>Produkti: {offerSnapshot.product}</p>
                  <p>Ngjyra: {offerSnapshot.color}</p>
                  <p>
                    Përmasat: {offerSnapshot.width} x {offerSnapshot.height} cm
                  </p>
                  <p>Sipërfaqja: {formatPrice(offerSnapshot.area)} m²</p>
                  <p>Çmimi: {formatPrice(offerSnapshot.pricePerM2)} €/m²</p>
                  <p className="pt-1 font-semibold text-blue-300">
                    💰 TOTALI: {formatPrice(offerSnapshot.total)} €
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-4 text-sm text-white/45">Çmimet janë pa montim.</div>
          </section>

          <section className="relative">
            <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute -bottom-6 right-0 h-32 w-32 rounded-full bg-amber-300/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-[34px] border border-white/12 bg-white/[0.06] shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
              <div className="border-b border-white/10 bg-white/[0.03] px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-blue-500/80 to-sky-300/60 shadow-inner">
                      <span className="text-sm font-semibold">AI</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold tracking-wide">
                        ALUSET Assistant
                      </div>
                      <div className="text-xs text-emerald-300">Online tani</div>
                    </div>
                  </div>
                  <div className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-white/60">
                    {step === "config"
                      ? "Konfigurim"
                      : step === "contact"
                        ? "Kontakt"
                        : "Gati për porosi"}
                  </div>
                </div>
              </div>

              <div className="max-h-[520px] space-y-4 overflow-y-auto px-4 py-5 md:px-5 md:py-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[86%] rounded-[24px] px-4 py-3 text-sm leading-6 shadow-lg md:text-[15px] ${
                        message.role === "user"
                          ? "rounded-br-md border border-blue-300/20 bg-gradient-to-br from-blue-500 to-sky-400 text-white"
                          : "rounded-bl-md border border-white/10 bg-white/[0.07] text-white/90 backdrop-blur-xl"
                      } ${latestMessageId === message.id ? "new-message-glow" : ""}`}
                      style={{ animation: "chatFadeIn 220ms ease-out" }}
                    >
                      <div>{message.text}</div>
                      <div
                        className={`mt-2 text-[11px] ${
                          message.role === "user"
                            ? "text-white/75"
                            : "text-white/45"
                        }`}
                      >
                        {message.time}
                      </div>
                    </div>
                  </div>
                ))}
                {isLoadingAi ? (
                  <div className="flex justify-start">
                    <div
                      className="rounded-bl-md max-w-[86%] rounded-[24px] border border-white/10 bg-white/[0.07] px-4 py-3 text-sm text-white/85 backdrop-blur-xl"
                      style={{ animation: "chatFadeIn 180ms ease-out" }}
                    >
                      <span className="typing-dots" aria-label="Asistenti po shkruan">
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                  </div>
                ) : null}
                <div ref={messagesEndRef} />

                <div className="flex flex-wrap gap-2 pt-2">
                  {quickActions.map((action) => (
                    <button
                      key={action}
                      onClick={() => setInput(action)}
                      className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-xs text-white/75 backdrop-blur-xl transition hover:bg-white/[0.09] hover:text-white"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 bg-black/10 p-4 md:p-5">
                <div className="rounded-[28px] border border-white/10 bg-white/[0.05] p-2 backdrop-blur-2xl">
                  <div className="flex items-end gap-2">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleSendMessage();
                      }}
                      className="min-h-[54px] flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-white/35"
                      placeholder={
                        step === "contact"
                          ? !data.name
                            ? "Shkruani emrin tuaj…"
                            : "Shkruani numrin e telefonit…"
                          : "Shkruani pyetjen ose përdorni konfiguratorin…"
                      }
                      disabled={isLoadingAi}
                    />
                    <button
                      onClick={() => void handleSendMessage()}
                      disabled={isLoadingAi}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-sky-400 shadow-[0_10px_30px_rgba(59,130,246,0.35)] transition hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                        <path
                          d="M4 12.5L19 5L13 20L10.5 14L4 12.5Z"
                          stroke="white"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-white/45">
                  <span>
                    {isLoadingAi
                      ? "Asistenti po përgjigjet…"
                      : aiError ?? "AI ndihmon me përmasa, ngjyra, motor dhe ofertë."}
                  </span>
                  <span>WhatsApp: {site.phoneDisplay}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <style jsx>{`
        @keyframes chatFadeIn {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .new-message-glow {
          box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.25),
            0 0 26px rgba(59, 130, 246, 0.2);
          transition: box-shadow 0.45s ease;
        }
        .typing-dots {
          display: inline-flex;
          gap: 5px;
          align-items: center;
          min-height: 16px;
        }
        .typing-dots span {
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.82);
          animation: typingBlink 1.1s infinite ease-in-out;
        }
        .typing-dots span:nth-child(2) {
          animation-delay: 0.15s;
        }
        .typing-dots span:nth-child(3) {
          animation-delay: 0.3s;
        }
        @keyframes typingBlink {
          0%,
          80%,
          100% {
            opacity: 0.25;
            transform: translateY(0);
          }
          40% {
            opacity: 1;
            transform: translateY(-1px);
          }
        }
      `}</style>
    </div>
  );
}
