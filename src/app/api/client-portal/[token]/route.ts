import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api/client";
import type { ClientPortalStatus } from "@/lib/api/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const trimmed = (token ?? "").trim();
  if (trimmed.length < 16) {
    return NextResponse.json(
      { error: "Invalid client transparency portal token." },
      { status: 404 }
    );
  }

  try {
    const data = await backendFetch<ClientPortalStatus>(
      `/api/v1/portal/${encodeURIComponent(trimmed)}/status`,
      {
        method: "GET",
        cache: "no-store",
        timeoutMs: 8000,
      }
    );
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to load client transparency status.";
    const status = message.toLowerCase().includes("not found") ? 404 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
