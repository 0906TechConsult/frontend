import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  organization?: string;
  scope?: string;
  preferredChannel?: string;
  timeline?: string;
  message?: string;
  website?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, referenceId: "0906-FILTERED" });
    }

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const message = (body.message ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please provide your full name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 15) {
      return NextResponse.json(
        { ok: false, error: "Please share a little more detail (at least 15 characters)." },
        { status: 400 }
      );
    }

    const referenceId = `0906-${Date.now().toString(36).toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      referenceId,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
