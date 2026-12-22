import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as { email?: string; code?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const code = (body.code ?? "").trim();

    if (!email || code.length !== 6) {
      return NextResponse.json(
        { ok: false, error: "Enter your email and 6-digit verification code." },
        { status: 422 }
      );
    }

    const data = await backendFetch<{ message: string }>(
      "/api/v1/auth/verify-email",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body: { email, code },
      }
    );

    return NextResponse.json({ ok: true, message: data.message });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
