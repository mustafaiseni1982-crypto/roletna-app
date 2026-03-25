import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Incoming =
  | { message: string }
  | { messages: { role: "assistant" | "user"; text: string }[] };

function pickMessage(body: Incoming): string {
  if ("message" in body && typeof body.message === "string") return body.message;
  if ("messages" in body && Array.isArray(body.messages) && body.messages.length) {
    const lastUser = [...body.messages].reverse().find((m) => m.role === "user");
    return lastUser?.text ?? "";
  }
  return "";
}

export async function POST(req: Request) {
  try {
    // 🔥 DEBUG
    console.log("API CALLED");

    if (!process.env.OPENAI_API_KEY) {
      console.error("NO API KEY");
      return NextResponse.json({ error: "API key mungon" }, { status: 500 });
    }

    const body = (await req.json()) as Incoming;
    const message = pickMessage(body);
    console.log("MESSAGE:", message);

    if (!message?.trim()) {
      return NextResponse.json({ error: "Mesazhi mungon" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: message,
    });

    console.log("OPENAI OK");

    return NextResponse.json({
      reply: response.output_text || "S’ka përgjigje",
    });
  } catch (error: any) {
    console.error("FULL ERROR:", error);

    return NextResponse.json(
      {
        error: error?.message || "Gabim në server",
      },
      { status: 500 },
    );
  }
}

