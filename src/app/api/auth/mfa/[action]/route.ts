import { NextRequest, NextResponse } from "next/server";
import { getServerTokens } from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

const ALLOWED_ACTIONS = new Set(["status", "enroll", "confirm", "disable"]);

async function proxyMFA(
  request: NextRequest,
  context: { params: Promise<{ action: string }> }
) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  const { action } = await context.params;
  if (!ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json(
      { ok: false, error: "Invalid MFA action." },
      { status: 404 }
    );
  }

  const { accessToken } = await getServerTokens();
  if (!accessToken) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown = undefined;
  if (request.method !== "GET") {
    const raw = await request.text();
    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        return NextResponse.json(
          { ok: false, error: "Invalid JSON payload." },
          { status: 400 }
        );
      }
    }
  }

  try {
    const data = await backendFetch<unknown>(`/api/v1/auth/mfa/${action}`, {
      method: request.method,
      token: accessToken,
      headers: forwardClientHeaders(request),
      body,
      cache: "no-store",
    });
    return NextResponse.json({ ok: true, data }, { status: 200 });
  } catch (err) {
    return bffErrorResponse(err, "MFA request failed.");
  }
}

export const GET = proxyMFA;
export const POST = proxyMFA;
