import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerTokens,
  setAuthCookies,
  tryRefreshTokens,
} from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch, BackendApiError } from "@/lib/api/client";
import {
  DEV_ACCESS_TOKEN,
  DEV_ADMIN_USER,
  devCreateInvite,
  devListCampaigns,
  devListInvites,
  devListOnboardings,
  devListSubscribers,
  devSendCampaign,
  devUpdateOnboardingStatus,
  isDevPreviewAllowed,
} from "@/lib/api/dev-store";
import type { OnboardingStatus, TokenPair } from "@/lib/api/types";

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

  if (isDevPreviewAllowed() && tokenToUse === DEV_ACCESS_TOKEN) {
    const joined = path.join("/");
    if (joined === "onboarding" && request.method === "GET") {
      const status = request.nextUrl.searchParams.get("status") ?? "";
      return NextResponse.json({
        ok: true,
        data: { onboardings: devListOnboardings(status) },
      });
    }
    if (
      path.length === 3 &&
      path[0] === "onboarding" &&
      path[2] === "status" &&
      request.method === "PATCH"
    ) {
      const payload = (body ?? {}) as { status?: OnboardingStatus };
      const updated = devUpdateOnboardingStatus(
        path[1],
        payload.status ?? "pending"
      );
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: "Onboarding record not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, data: updated });
    }
    if (joined === "onboarding/invites" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { invites: devListInvites() },
      });
    }
    if (joined === "onboarding/invites" && request.method === "POST") {
      const payload = (body ?? {}) as {
        company_name?: string;
        contact_email?: string;
        preset_scope?: string[];
        notes?: string;
        expires_days?: number;
      };
      return NextResponse.json({
        ok: true,
        data: devCreateInvite(payload),
      });
    }
    if (joined === "campaigns" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { campaigns: devListCampaigns() },
      });
    }
    if (joined === "campaigns/send" && request.method === "POST") {
      const payload = (body ?? {}) as {
        subject: string;
        audience_segment: string;
        headline: string;
        body: string;
        cta_label?: string;
        cta_url?: string;
      };
      return NextResponse.json({
        ok: true,
        data: devSendCampaign(payload),
      });
    }
    if (joined === "subscribers" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { subscribers: devListSubscribers() },
      });
    }
    if (joined === "users" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { users: [DEV_ADMIN_USER] },
      });
    }
    if (joined === "inquiries") {
      return NextResponse.json({ ok: true, data: { inquiries: [] } });
    }
    if (joined === "services") {
      return NextResponse.json({ ok: true, data: { services: [] } });
    }
    if (joined === "projects") {
      return NextResponse.json({ ok: true, data: { projects: [] } });
    }
    if (joined === "faqs") {
      return NextResponse.json({ ok: true, data: { faqs: [] } });
    }
    if (joined === "audit-logs") {
      return NextResponse.json({ ok: true, data: { audit_logs: [] } });
    }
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
        if (isDevPreviewAllowed() && tokenToUse === DEV_ACCESS_TOKEN) {
    const joined = path.join("/");
    if (joined === "onboarding" && request.method === "GET") {
      const status = request.nextUrl.searchParams.get("status") ?? "";
      return NextResponse.json({
        ok: true,
        data: { onboardings: devListOnboardings(status) },
      });
    }
    if (
      path.length === 3 &&
      path[0] === "onboarding" &&
      path[2] === "status" &&
      request.method === "PATCH"
    ) {
      const payload = (body ?? {}) as { status?: OnboardingStatus };
      const updated = devUpdateOnboardingStatus(
        path[1],
        payload.status ?? "pending"
      );
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: "Onboarding record not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, data: updated });
    }
    if (joined === "onboarding/invites" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { invites: devListInvites() },
      });
    }
    if (joined === "onboarding/invites" && request.method === "POST") {
      const payload = (body ?? {}) as {
        company_name?: string;
        contact_email?: string;
        preset_scope?: string[];
        notes?: string;
        expires_days?: number;
      };
      return NextResponse.json({
        ok: true,
        data: devCreateInvite(payload),
      });
    }
    if (joined === "campaigns" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { campaigns: devListCampaigns() },
      });
    }
    if (joined === "campaigns/send" && request.method === "POST") {
      const payload = (body ?? {}) as {
        subject: string;
        audience_segment: string;
        headline: string;
        body: string;
        cta_label?: string;
        cta_url?: string;
      };
      return NextResponse.json({
        ok: true,
        data: devSendCampaign(payload),
      });
    }
    if (joined === "subscribers" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { subscribers: devListSubscribers() },
      });
    }
    if (joined === "users" && request.method === "GET") {
      return NextResponse.json({
        ok: true,
        data: { users: [DEV_ADMIN_USER] },
      });
    }
    if (joined === "inquiries") {
      return NextResponse.json({ ok: true, data: { inquiries: [] } });
    }
    if (joined === "services") {
      return NextResponse.json({ ok: true, data: { services: [] } });
    }
    if (joined === "projects") {
      return NextResponse.json({ ok: true, data: { projects: [] } });
    }
    if (joined === "faqs") {
      return NextResponse.json({ ok: true, data: { faqs: [] } });
    }
    if (joined === "audit-logs") {
      return NextResponse.json({ ok: true, data: { audit_logs: [] } });
    }
  }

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
