import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import type { SubscriberRecord, SubscriberType } from "@/lib/api/types";

interface SubscribePayload {
  email?: string;
  subscriber_type?: SubscriberType;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubscribePayload;
    const email = (body.email ?? "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 422 }
      );
    }

    const subscriber = await backendFetch<SubscriberRecord>(
      "/api/v1/subscribers",
      {
        method: "POST",
        body: {
          email,
          subscriber_type: body.subscriber_type ?? "general",
        },
      }
    );

    return NextResponse.json({ ok: true, subscriber }, { status: 201 });
  } catch (err) {
    return bffErrorResponse(err, "Unable to subscribe right now.");
  }
}
