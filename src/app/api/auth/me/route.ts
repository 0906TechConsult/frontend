import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerTokens,
  setAuthCookies,
  tryRefreshTokens,
} from "@/lib/api/auth-cookies";
import { backendFetch, BackendApiError } from "@/lib/api/client";
import {
  DEV_ACCESS_TOKEN,
  DEV_ADMIN_USER,
  isDevPreviewAllowed,
} from "@/lib/api/dev-store";
import type { AuthUser } from "@/lib/api/types";

export async function GET(request: Request) {
  const { accessToken, refreshToken } = await getServerTokens();

  if (!accessToken && !refreshToken) {
    return NextResponse.json(
      { ok: false, error: "Not authenticated." },
      { status: 401 }
    );
  }

  if (accessToken) {
    if (isDevPreviewAllowed() && accessToken === DEV_ACCESS_TOKEN) {
      return NextResponse.json(
        { ok: true, user: DEV_ADMIN_USER },
        { status: 200 }
      );
    }
    try {
      const user = await backendFetch<AuthUser>("/api/v1/auth/me", {
        method: "GET",
        token: accessToken,
        cache: "no-store",
      });
      return NextResponse.json({ ok: true, user }, { status: 200 });
    } catch (err) {
      if (!(err instanceof BackendApiError) || err.status !== 401) {
        return NextResponse.json(
          { ok: false, error: "Unable to verify session." },
          { status: 502 }
        );
      }
    }
  }

  if (refreshToken) {
    const pair = await tryRefreshTokens(refreshToken);
    if (pair) {
      const res = NextResponse.json(
        { ok: true, user: pair.user },
        { status: 200 }
      );
      setAuthCookies(res, pair, request);
      return res;
    }
  }

  const res = NextResponse.json(
    { ok: false, error: "Session expired." },
    { status: 401 }
  );
  clearAuthCookies(res, request);
  return res;
}
