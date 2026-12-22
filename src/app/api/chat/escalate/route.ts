import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import type { ChatThreadDetail } from "@/lib/api/chat";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import { validateStrictEmail, validateStrictPhone } from "@/lib/validation";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as {
      visitorToken?: string;
      name?: string;
      email?: string;
      phone?: string;
      company?: string;
      topic?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const phone = (body.phone ?? "").trim();

    if (name.length < 2 || (!email && !phone)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter your name and either an email or WhatsApp/phone number.",
        },
        { status: 422 }
      );
    }
    if (email) {
      const emailErr = validateStrictEmail(email);
      if (emailErr) {
        return NextResponse.json({ ok: false, error: emailErr }, { status: 422 });
      }
    }
    if (phone) {
      const phoneErr = validateStrictPhone(phone, false);
      if (phoneErr) {
        return NextResponse.json({ ok: false, error: phoneErr }, { status: 422 });
      }
    }

    const data = await backendFetch<ChatThreadDetail>("/api/v1/chat/escalate", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: {
        visitor_token: body.visitorToken ?? "",
        name,
        email,
        phone,
        company: (body.company ?? "").trim(),
        topic: (body.topic ?? "").trim(),
      },
    });

    return NextResponse.json({ ok: true, thread: data });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
