import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api/client";

export async function GET() {
  let backendStatus: "ready" | "unreachable" = "unreachable";

  try {
    const res = await backendFetch<{ status: string }>("/readyz", {
      method: "GET",
      timeoutMs: 2500,
      cache: "no-store",
    });
    if (res?.status === "ready") {
      backendStatus = "ready";
    }
  } catch {
    backendStatus = "unreachable";
  }

  return NextResponse.json(
    {
      status: backendStatus === "ready" ? "ok" : "degraded",
      service: "0906-technologies-frontend",
      backend: backendStatus,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
