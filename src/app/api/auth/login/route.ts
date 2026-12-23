import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { TokenPair } from "@/lib/api/types";

interface LoginBody {
  email?: string;
  password?: string;
  mfa_code?: string;
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as LoginBody;
    const email = (body.email ?? "").trim();
    const password = body.password ?? "";
    const mfaCode = (body.mfa_code ?? "").trim();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email and password are required." },
        { status: 422 }
      );
    }

    const pair = await backendFetch<TokenPair>("/api/v1/auth/login", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: mfaCode ? { email, password, mfa_code: mfaCode } : { email, password },
      cache: "no-store",
    });

    const res = NextResponse.json(
      { ok: true, user: pair.user },
      { status: 200 }
    );
    setAuthCookies(res, pair, request);
    return res;
  } catch (err) {
    return bffErrorResponse(err, "Authentication service unavailable.");
  }
}
