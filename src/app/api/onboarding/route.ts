import { NextResponse } from "next/server";
import { backendFetch, BackendApiError } from "@/lib/api/client";
import {
  devCreateOnboarding,
  devResolveInvite,
  isDevPreviewAllowed,
} from "@/lib/api/dev-store";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type {
  ClientOnboardingRecord,
  OnboardingInviteRecord,
} from "@/lib/api/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const invite = searchParams.get("invite")?.trim() ?? "";
  if (!invite) {
    return NextResponse.json(
      { ok: false, error: "Invite token is required." },
      { status: 400 }
    );
  }

  try {
    const data = await backendFetch<OnboardingInviteRecord>(
      `/api/v1/onboarding/invites/${encodeURIComponent(invite)}`,
      {
        method: "GET",
        headers: forwardClientHeaders(request),
        cache: "no-store",
      }
    );
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    if (err instanceof BackendApiError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status }
      );
    }
    if (isDevPreviewAllowed()) {
      const localInvite = devResolveInvite(invite);
      if (!localInvite) {
        return NextResponse.json(
          { ok: false, error: "Invite link is invalid or has expired." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, data: localInvite });
    }
    return NextResponse.json(
      { ok: false, error: "Unable to verify onboarding invite." },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  try {
    const data = await backendFetch<ClientOnboardingRecord>(
      "/api/v1/onboarding",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body,
      }
    );
    return NextResponse.json({ ok: true, data }, { status: 201 });
  } catch (err) {
    if (err instanceof BackendApiError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status }
      );
    }
    if (isDevPreviewAllowed()) {
      const companyName = String(body.company_name ?? "").trim();
      const contactName = String(body.contact_name ?? "").trim();
      const contactEmail = String(body.contact_email ?? "").trim();
      if (companyName.length < 2 || contactName.length < 2 || !contactEmail.includes("@")) {
        return NextResponse.json(
          {
            ok: false,
            error: "Please provide valid company name, contact name, and email.",
          },
          { status: 400 }
        );
      }
      const created = devCreateOnboarding({
        invite_token: String(body.invite_token ?? ""),
        company_name: companyName,
        industry: String(body.industry ?? ""),
        website: String(body.website ?? ""),
        contact_name: contactName,
        contact_email: contactEmail.toLowerCase(),
        contact_phone: String(body.contact_phone ?? ""),
        location: String(body.location ?? ""),
        project_scope: Array.isArray(body.project_scope)
          ? (body.project_scope as string[])
          : [],
        goals: String(body.goals ?? ""),
        timeline: String(body.timeline ?? ""),
        budget_tier: String(body.budget_tier ?? ""),
        marketing_opt_in: Boolean(body.marketing_opt_in),
      });
      return NextResponse.json({ ok: true, data: created }, { status: 201 });
    }
    return NextResponse.json(
      { ok: false, error: "Unable to submit onboarding registration." },
      { status: 503 }
    );
  }
}
