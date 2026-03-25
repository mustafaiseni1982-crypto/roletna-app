import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, phone, message } = body as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof phone !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !phone.trim() ||
    !message.trim()
  ) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[contact]", { name: name.trim(), phone: phone.trim(), message: message.trim().slice(0, 500) });
  }

  return NextResponse.json({ ok: true });
}
