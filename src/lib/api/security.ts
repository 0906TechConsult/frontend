import { NextResponse } from "next/server";

/**
 * Verifies that state-changing BFF requests originate from the same host/site.
 * Defends httpOnly cookie endpoints against Cross-Site Request Forgery (CSRF).
 */
export function verifySameOrigin(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      // Ignore malformed env URL
    }
  }

  const candidate = origin || referer;
  if (!candidate) {
    // In production, block cookie-authenticated state-changing browser requests missing Origin/Referer.
    if (
      process.env.NODE_ENV === "production" &&
      Boolean(request.headers.get("cookie"))
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing request origin.",
          code: "CSRF_BLOCKED",
        },
        { status: 403 }
      );
    }
    return null;
  }

  try {
    const parsedHost = new URL(candidate).host.toLowerCase();
    if (allowedHosts.size > 0 && !allowedHosts.has(parsedHost)) {
      return NextResponse.json(
        { ok: false, error: "Cross-origin request blocked.", code: "CSRF_BLOCKED" },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin.", code: "CSRF_BLOCKED" },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Forwards real client IP and User-Agent headers to the Go backend so
 * rate limiters and immutable audit logs record the actual caller.
 */
export function forwardClientHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {};
  const xff =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip");
  if (xff) {
    headers["X-Forwarded-For"] = xff;
  }
  const ua = request.headers.get("user-agent");
  if (ua) {
    headers["User-Agent"] = ua;
  }
  return headers;
}

/**
 * Determines whether auth cookies should carry the `Secure` attribute.
 */
export function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  if (request?.headers.get("x-forwarded-proto") === "https") return true;
  const host = request?.headers.get("host") || "";
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return false;
  }
  return process.env.NODE_ENV === "production";
}
