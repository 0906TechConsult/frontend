import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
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
    return bffErrorResponse(err, "Unable to verify onboarding invite.");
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
    return bffErrorResponse(err, "Unable to submit onboarding registration.");
  }
}
