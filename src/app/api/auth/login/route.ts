import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch, BackendApiError } from "@/lib/api/client";
import {
  DEV_ACCESS_TOKEN,
  DEV_ADMIN_EMAIL,
  DEV_ADMIN_PASSWORD,
  DEV_ADMIN_USER,
  DEV_REFRESH_TOKEN,
  isDevPreviewAllowed,
} from "@/lib/api/dev-store";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { TokenPair } from "@/lib/api/types";

interface LoginBody {
  email?: string;
  password?: string;
}

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  let email = "";
  let password = "";

  try {
    const body = (await request.json()) as LoginBody;
    email = (body.email ?? "").trim();
    password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email and password are required." },
        { status: 422 }
      );
    }

    const pair = await backendFetch<TokenPair>("/api/v1/auth/login", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: { email, password },
      cache: "no-store",
    });

    const res = NextResponse.json(
      { ok: true, user: pair.user },
      { status: 200 }
    );
    setAuthCookies(res, pair, request);
    return res;
  } catch (err) {
    if (
      !(err instanceof BackendApiError) &&
      isDevPreviewAllowed() &&
      email.toLowerCase() === DEV_ADMIN_EMAIL &&
      password === DEV_ADMIN_PASSWORD
    ) {
      const devPair: TokenPair = {
        access_token: DEV_ACCESS_TOKEN,
        refresh_token: DEV_REFRESH_TOKEN,
        expires_in: 3600,
        user: DEV_ADMIN_USER,
      };
      const res = NextResponse.json(
        { ok: true, user: DEV_ADMIN_USER },
        { status: 200 }
      );
      setAuthCookies(res, devPair, request);
      return res;
    }
    return bffErrorResponse(err, "Invalid email or password.");
  }
}
