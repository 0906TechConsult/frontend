import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { CreateInquiryRequest, Inquiry } from "@/lib/api/types";
import { validateStrictEmail, validateStrictPhone } from "@/lib/validation";

interface TicketPayload {
  name?: string;
  email?: string;
  company?: string;
  phone?: string;
  notes?: string;
  selectedAreas?: string[];
  idempotencyKey?: string;
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as TicketPayload;
    const fullName = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const company = (body.company ?? "").trim();
    const phone = (body.phone ?? "").trim();
    const notes = (body.notes ?? "").trim();
    const selectedAreas = Array.isArray(body.selectedAreas)
      ? body.selectedAreas.map((s) => s.trim()).filter(Boolean)
      : [];

    if (fullName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full name." },
        { status: 422 }
      );
    }

    const emailErr = validateStrictEmail(email);
    if (emailErr) {
      return NextResponse.json(
        { ok: false, error: emailErr },
        { status: 422 }
      );
    }

    const phoneErr = validateStrictPhone(phone, false);
    if (phoneErr) {
      return NextResponse.json(
        { ok: false, error: phoneErr },
        { status: 422 }
      );
    }

    if (selectedAreas.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Please select at least one service area." },
        { status: 422 }
      );
    }

    const scopeSummary = selectedAreas.join(", ");
    const composedMessage = [
      `[Service Ticket] Requested Scope: ${scopeSummary}`,
      phone ? `Phone / WhatsApp: ${phone}` : "",
      notes ? `Client Notes: ${notes}` : "Client requested support team follow-up on the selected scope.",
    ]
      .filter(Boolean)
      .join("\n");

    const payload: CreateInquiryRequest = {
      inquiry_type: "enterprise_client",
      full_name: fullName,
      email,
      company: company || undefined,
      budget_tier: "Service Ticket",
      message: composedMessage,
      idempotency_key: body.idempotencyKey || undefined,
      metadata: {
        source: "service_ticket",
        selected_areas: selectedAreas,
        ...(phone ? { phone } : {}),
      },
    };

    const created = await backendFetch<Inquiry>("/api/v1/inquiries", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: payload,
    });

    const ticketCode = `TKT-${created.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      ticketId: created.id,
      ticketCode,
    });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
