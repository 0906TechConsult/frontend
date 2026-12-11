import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerTokens,
  setAuthCookies,
  tryRefreshTokens,
} from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch, BackendApiError } from "@/lib/api/client";
import type { TokenPair } from "@/lib/api/types";

async function proxyAdmin(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const targetPath = `/api/v1/admin/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

  const { accessToken, refreshToken } = await getServerTokens();
  if (!accessToken && !refreshToken) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown = undefined;
  if (
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    request.method !== "DELETE"
  ) {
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

  let rotatedPair: TokenPair | null = null;
  let tokenToUse = accessToken;

  if (!tokenToUse && refreshToken) {
    rotatedPair = await tryRefreshTokens(refreshToken);
    if (!rotatedPair) {
      const res = NextResponse.json(
        { ok: false, error: "Session expired." },
        { status: 401 }
      );
      clearAuthCookies(res);
      return res;
    }
    tokenToUse = rotatedPair.access_token;
  }

  try {
    const data = await backendFetch<unknown>(targetPath, {
      method: request.method,
      token: tokenToUse,
      body,
      cache: "no-store",
    });

    const res = NextResponse.json({ ok: true, data }, { status: 200 });
    if (rotatedPair) {
      setAuthCookies(res, rotatedPair);
    }
    return res;
  } catch (err) {
    if (err instanceof BackendApiError && err.status === 401 && refreshToken) {
      const pair = await tryRefreshTokens(refreshToken);
      if (pair) {
        try {
          const retryData = await backendFetch<unknown>(targetPath, {
            method: request.method,
            token: pair.access_token,
            body,
            cache: "no-store",
          });
          const res = NextResponse.json(
            { ok: true, data: retryData },
            { status: 200 }
          );
          setAuthCookies(res, pair);
          return res;
        } catch (retryErr) {
          return bffErrorResponse(retryErr, "Admin request failed.");
        }
      }

      const res = NextResponse.json(
        { ok: false, error: "Session expired." },
        { status: 401 }
      );
      clearAuthCookies(res);
      return res;
    }

    return bffErrorResponse(err, "Admin request failed.");
  }
}

export const GET = proxyAdmin;
export const POST = proxyAdmin;
export const PUT = proxyAdmin;
export const PATCH = proxyAdmin;
export const DELETE = proxyAdmin;
