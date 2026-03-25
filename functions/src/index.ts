import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import cors from "cors";
import "dotenv/config";
import OpenAI from "openai";

admin.initializeApp();
const db = admin.firestore();

type ChatInput = {
  message: string;
};

type ChatOutput = {
  reply: string;
};

type ErrorOutput = {
  error: {
    message: string;
    code?: string;
  };
};

const allowedOrigin = process.env.FRONTEND_ORIGIN?.trim();
const corsMiddleware = cors({
  origin: allowedOrigin ? [allowedOrigin] : true,
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

function jsonError(res: Parameters<ReturnType<typeof onRequest>>[1], status: number, message: string, code?: string) {
  const payload: ErrorOutput = { error: { message, code } };
  res.status(status).json(payload);
}

function requireOpenAiKey(): string {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error("Missing OPENAI_API_KEY in functions/.env");
  }
  return key;
}

export const chat = onRequest(
  {
    region: "europe-west1",
    cors: false,
    timeoutSeconds: 60,
    memory: "256MiB",
  },
  async (req, res) => {
    corsMiddleware(req, res, async () => {
      if (req.method === "OPTIONS") {
        res.status(204).send("");
        return;
      }

      if (req.method !== "POST") {
        jsonError(res, 405, "Method not allowed. Use POST.");
        return;
      }

      logger.info("chat request arrived", {
        method: req.method,
        path: req.path,
        origin: req.get("origin"),
      });

      try {
        const body = (req.body ?? {}) as Partial<ChatInput>;
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message) {
          jsonError(res, 400, "Invalid input. Expected { message: string }.");
          return;
        }

        const apiKey = requireOpenAiKey();
        const client = new OpenAI({ apiKey });

        const model = (process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini") as string;
        const response = await client.responses.create({
          model,
          input: message,
        });

        const reply = (response.output_text ?? "").trim();
        logger.info("openai responded", {
          model,
          hasReply: Boolean(reply),
          usage: response.usage ?? undefined,
        });

        // Optional but recommended: persist into Firestore
        try {
          await db.collection("orders").add({
            message,
            reply,
            model,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            origin: req.get("origin") ?? null,
            userAgent: req.get("user-agent") ?? null,
          });
        } catch (err) {
          logger.error("failed to save to firestore", err);
        }

        const payload: ChatOutput = { reply };
        res.status(200).json(payload);
      } catch (err: unknown) {
        logger.error("chat failure", err);

        const msg =
          err instanceof Error ? err.message : "Unexpected error while generating response.";
        const code =
          err instanceof Error && /OPENAI_API_KEY/i.test(err.message) ? "missing_api_key" : "internal_error";

        const status = code === "missing_api_key" ? 500 : 500;
        jsonError(res, status, msg, code);
      }
    });
  }
);

