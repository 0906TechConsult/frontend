import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as {
      email?: string;
      code?: string;
      newPassword?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const code = (body.code ?? "").trim();
    const newPassword = body.newPassword ?? "";

    if (!email || code.length !== 6 || newPassword.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Enter your email, the 6-digit OTP code, and a new password (min 10 characters).",
        },
        { status: 422 }
      );
    }

    const data = await backendFetch<{ message: string }>(
      "/api/v1/auth/reset-password",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body: { email, code, new_password: newPassword },
      }
    );

    return NextResponse.json({ ok: true, message: data.message });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
