"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CHAT_API_URL, buildAlusetSalesMessage } from "@/lib/chat-api";
import { site } from "@/lib/site";

type Msg = { role: "assistant" | "user"; text: string };

const welcome: Msg = {
  role: "assistant",
  text: "Përshëndetje! Jam asistenti ALUSET. Më shkruani gjerësinë dhe lartësinë në cm për të filluar.",
};

export function HomeOrderChatWidget() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([welcome]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    const history = [...messages, { role: "user" as const, text }];
    setMessages(history);
    setLoading(true);
    try {
      const res = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: buildAlusetSalesMessage(history),
        }),
      });
      const data = (await res.json()) as { reply?: string };
      if (!res.ok) {
        setError("Gabim në server");
        return;
      }
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text:
            data.reply?.trim() ||
            "Ju lutem vazhdoni me dimensionet ose pyetjen tjetër.",
        },
      ]);
    } catch {
      setError("Gabim në server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
        className="glass-panel fixed bottom-5 left-5 z-[55] flex h-14 items-center gap-2 rounded-full border border-white/18 px-4 text-sm font-semibold text-white sm:bottom-8 sm:left-8"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-xs font-bold">
          AI
        </span>
        <span className="hidden sm:inline">Asistent porosie</span>
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="glass-panel fixed bottom-[4.5rem] left-4 right-4 z-[56] flex max-h-[min(76vh,560px)] flex-col overflow-hidden rounded-2xl border border-white/18 sm:bottom-24 sm:left-8 sm:right-auto sm:w-[min(100%,24rem)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  {site.name} Assistant
                </p>
                <p className="text-[11px] text-ink-300">Shitje & porosi</p>
              </div>
              <Link
                href="/porosi-chat"
                className="rounded-lg px-2 py-1 text-xs text-ink-200 hover:bg-white/10 hover:text-white"
              >
                Full chat
              </Link>
            </div>

            <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.map((m, i) => (
                <div
                  key={`${i}-${m.role}`}
                  className={
                    m.role === "user"
                      ? "ml-6 rounded-2xl bg-white/[0.1] px-3 py-2 text-sm text-ink-100"
                      : "mr-4 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-ink-100"
                  }
                >
                  {m.text}
                </div>
              ))}
              {loading ? <p className="text-xs text-ink-400">Duke përgjigjur…</p> : null}
              {error ? <p className="text-xs text-red-300/90">{error}</p> : null}
            </div>

            <div className="border-t border-white/10 p-3">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  placeholder="Shkruani mesazhin…"
                  disabled={loading}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-2.5 text-sm text-white outline-none placeholder:text-ink-500"
                />
                <button
                  type="button"
                  onClick={() => void send()}
                  disabled={loading || !input.trim()}
                  className="btn-primary-premium rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Dërgo
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

