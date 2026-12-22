import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { CreateInquiryRequest, Inquiry, InquiryType } from "@/lib/api/types";
import { validateStrictEmail, validateStrictPhone } from "@/lib/validation";

interface ContactBffPayload {
  inquiryType?: InquiryType;
  name?: string;
  email?: string;
  company?: string;
  roleTitle?: string;
  budgetTier?: string;
  phone?: string;
  message?: string;
  attachmentIds?: string[];
  idempotencyKey?: string;
  website?: string;
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as ContactBffPayload;

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, referenceId: "0906-FILTERED" });
    }

    const fullName = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const message = (body.message ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please provide your full name.",
          fields: { full_name: "must be at least 2 characters" },
        },
        { status: 422 }
      );
    }

    const emailErr = validateStrictEmail(email);
    if (emailErr) {
      return NextResponse.json(
        {
          ok: false,
          error: emailErr,
          fields: { email: emailErr },
        },
        { status: 422 }
      );
    }

    const phoneErr = validateStrictPhone(body.phone ?? "", false);
    if (phoneErr) {
      return NextResponse.json(
        {
          ok: false,
          error: phoneErr,
          fields: { phone: phoneErr },
        },
        { status: 422 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please share a little more detail (at least 10 characters).",
          fields: { message: "must be at least 10 characters" },
        },
        { status: 422 }
      );
    }

    const payload: CreateInquiryRequest = {
      inquiry_type: body.inquiryType ?? "general",
      full_name: fullName,
      email,
      company: body.company?.trim() || undefined,
      role_title: body.roleTitle?.trim() || undefined,
      budget_tier: body.budgetTier?.trim() || undefined,
      message,
      attachment_ids:
        Array.isArray(body.attachmentIds) && body.attachmentIds.length > 0
          ? body.attachmentIds
          : undefined,
      idempotency_key: body.idempotencyKey?.trim() || undefined,
      metadata: {
        source: "web_contact_form",
        ...(body.phone?.trim() ? { phone: body.phone.trim() } : {}),
      },
    };

    const headers: Record<string, string> = {
      ...forwardClientHeaders(request),
    };
    const idemKey =
      request.headers.get("Idempotency-Key") || body.idempotencyKey;
    if (idemKey) {
      headers["Idempotency-Key"] = idemKey;
    }

    const inquiry = await backendFetch<Inquiry>("/api/v1/inquiries", {
      method: "POST",
      headers,
      body: payload,
    });

    return NextResponse.json(
      {
        ok: true,
        referenceId: inquiry.id,
        inquiry,
      },
      { status: 201 }
    );
  } catch (err) {
    return bffErrorResponse(
      err,
      "Unable to reach the inquiry service right now. Please try again shortly."
    );
  }
}
