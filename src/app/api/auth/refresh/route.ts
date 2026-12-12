import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerTokens,
  setAuthCookies,
  tryRefreshTokens,
} from "@/lib/api/auth-cookies";
import { verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  const { refreshToken } = await getServerTokens();
  if (!refreshToken) {
    const res = NextResponse.json(
      { ok: false, error: "No refresh token." },
      { status: 401 }
    );
    clearAuthCookies(res, request);
    return res;
  }

  const pair = await tryRefreshTokens(refreshToken);
  if (!pair) {
    const res = NextResponse.json(
      { ok: false, error: "Session expired." },
      { status: 401 }
    );
    clearAuthCookies(res, request);
    return res;
  }

  const res = NextResponse.json({ ok: true, user: pair.user }, { status: 200 });
  setAuthCookies(res, pair, request);
  return res;
}
