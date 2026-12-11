import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerTokens,
  setAuthCookies,
  tryRefreshTokens,
} from "@/lib/api/auth-cookies";

export async function POST() {
  const { refreshToken } = await getServerTokens();
  if (!refreshToken) {
    const res = NextResponse.json(
      { ok: false, error: "No refresh token." },
      { status: 401 }
    );
    clearAuthCookies(res);
    return res;
  }

  const pair = await tryRefreshTokens(refreshToken);
  if (!pair) {
    const res = NextResponse.json(
      { ok: false, error: "Session expired." },
      { status: 401 }
    );
    clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json({ ok: true, user: pair.user }, { status: 200 });
  setAuthCookies(res, pair);
  return res;
}
