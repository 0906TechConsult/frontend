import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { SubscriberRecord, SubscriberType } from "@/lib/api/types";
import { validateStrictEmail } from "@/lib/validation";

interface SubscribePayload {
  email?: string;
  subscriber_type?: SubscriberType;
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as SubscribePayload;
    const email = (body.email ?? "").trim();

    const emailErr = validateStrictEmail(email);
    if (emailErr) {
      return NextResponse.json(
        { ok: false, error: emailErr },
        { status: 422 }
      );
    }

    const subscriber = await backendFetch<SubscriberRecord>(
      "/api/v1/subscribers",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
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
