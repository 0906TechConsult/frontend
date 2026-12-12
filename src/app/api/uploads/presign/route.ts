import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";
import type { PresignUploadRequest, PresignUploadResult } from "@/lib/api/types";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as PresignUploadRequest;
    const result = await backendFetch<PresignUploadResult>(
      "/api/v1/uploads/presign",
      {
        method: "POST",
        headers: forwardClientHeaders(request),
        body: {
          filename: (body.filename ?? "").trim(),
          content_type: (body.content_type ?? "").trim(),
          size_bytes: Number(body.size_bytes ?? 0),
        },
      }
    );

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    return bffErrorResponse(err, "Unable to initialize file upload.");
  }
}
