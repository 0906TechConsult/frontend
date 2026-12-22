import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/api/auth-cookies";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { AuthUser, TokenPair } from "@/lib/api/types";

interface RegisterBody {
  fullName?: string;
  email?: string;
  password?: string;
  role?: string;
  inviteCode?: string;
}

interface RegisterResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: AuthUser;
  pending_approval?: boolean;
  message?: string;
}

const ALLOWED_SIGNUP_ROLES = new Set([
  "account_manager",
  "support",
  "staff",
]);

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as RegisterBody;
    const fullName = (body.fullName ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const role = (body.role ?? "").trim();
    const inviteCode = (body.inviteCode ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          error: "Full name must be at least 2 characters.",
          fields: { fullName: "Full name must be at least 2 characters." },
        },
        { status: 422 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid work email address.",
          fields: { email: "Please enter a valid work email address." },
        },
        { status: 422 }
      );
    }

    if (password.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          error: "Password must be at least 10 characters.",
          fields: { password: "Password must be at least 10 characters." },
        },
        { status: 422 }
      );
    }

    if (!ALLOWED_SIGNUP_ROLES.has(role)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please select a valid staff role.",
          fields: { role: "Please select a valid staff role." },
        },
        { status: 422 }
      );
    }

    const payload: Record<string, string> = {
      full_name: fullName,
      email,
      password,
      role,
    };
    if (inviteCode) {
      payload.invite_code = inviteCode;
    }

    const result = await backendFetch<RegisterResponse>(
      "/api/v1/auth/register",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body: payload,
        cache: "no-store",
      }
    );

    const hasTokenPair = Boolean(
      result?.access_token && result?.refresh_token && result?.user
    );
    const activated = hasTokenPair || Boolean(result?.user?.is_active);
    const pendingApproval =
      result?.pending_approval !== undefined
        ? result.pending_approval
        : !activated;

    const res = NextResponse.json(
      {
        ok: true,
        activated,
        pendingApproval,
        hasSession: hasTokenPair,
        user: result?.user,
        message: result?.message,
      },
      { status: 201 }
    );

    if (hasTokenPair) {
      setAuthCookies(res, result as TokenPair, request);
    }

    return res;
  } catch (err) {
    return bffErrorResponse(err, "Registration service unavailable.");
  }
}
