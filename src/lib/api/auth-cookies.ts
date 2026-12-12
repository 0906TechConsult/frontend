import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { backendFetch } from "./client";
import { shouldUseSecureCookie } from "./security";
import type { TokenPair } from "./types";

export const ACCESS_COOKIE = "0906_access_token";
export const REFRESH_COOKIE = "0906_refresh_token";

export function setAuthCookies(
  res: NextResponse,
  pair: TokenPair,
  request?: Request
) {
  const secure = shouldUseSecureCookie(request);

  res.cookies.set(ACCESS_COOKIE, pair.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: pair.expires_in > 0 ? pair.expires_in : 900,
  });

  res.cookies.set(REFRESH_COOKIE, pair.refresh_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearAuthCookies(res: NextResponse, request?: Request) {
  const secure = shouldUseSecureCookie(request);

  res.cookies.set(ACCESS_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(REFRESH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}

export async function getServerTokens(): Promise<{
  accessToken?: string;
  refreshToken?: string;
}> {
  const store = await cookies();
  return {
    accessToken: store.get(ACCESS_COOKIE)?.value,
    refreshToken: store.get(REFRESH_COOKIE)?.value,
  };
}

export async function tryRefreshTokens(
  refreshToken: string
): Promise<TokenPair | null> {
  try {
    return await backendFetch<TokenPair>("/api/v1/auth/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
      cache: "no-store",
    });
  } catch {
    return null;
  }
}
