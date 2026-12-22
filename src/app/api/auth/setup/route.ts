import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { TokenPair } from "@/lib/api/types";

export async function GET() {
  try {
    const status = await backendFetch<{
      needs_setup: boolean;
      setup_key_required: boolean;
    }>("/api/v1/auth/setup-status", { method: "GET", cache: "no-store" });
    return NextResponse.json({ ok: true, ...status });
  } catch (err) {
    return bffErrorResponse(err);
  }
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      setupKey?: string;
    };

    const fullName = (body.fullName ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const setupKey = (body.setupKey ?? "").trim();

    if (fullName.length < 2 || !email || password.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Provide a valid full name, work email, and password (at least 10 characters).",
        },
        { status: 422 }
      );
    }

    const pair = await backendFetch<TokenPair>("/api/v1/auth/setup-super-admin", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: {
        full_name: fullName,
        email,
        password,
        setup_key: setupKey,
      },
    });

    const res = NextResponse.json({ ok: true, user: pair.user }, { status: 201 });
    setAuthCookies(res, pair);
    return res;
  } catch (err) {
    return bffErrorResponse(err);
  }
}
