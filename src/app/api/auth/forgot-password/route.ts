import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid work email address." },
        { status: 422 }
      );
    }

    const data = await backendFetch<{ message: string }>(
      "/api/v1/auth/forgot-password",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body: { email },
      }
    );

    return NextResponse.json({ ok: true, message: data.message });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
