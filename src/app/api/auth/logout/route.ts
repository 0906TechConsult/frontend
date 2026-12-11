import { NextResponse } from "next/server";
import { clearAuthCookies, getServerTokens } from "@/lib/api/auth-cookies";
import { backendFetch } from "@/lib/api/client";

export async function POST() {
  const { accessToken, refreshToken } = await getServerTokens();

  if (accessToken && refreshToken) {
    try {
      await backendFetch("/api/v1/auth/logout", {
        method: "POST",
        token: accessToken,
        body: { refresh_token: refreshToken },
        cache: "no-store",
      });
    } catch {
      // Clear local session cookies even if upstream token was already expired.
    }
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearAuthCookies(res);
  return res;
}
