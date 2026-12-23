import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api/client";

export async function GET() {
  try {
    const data = await backendFetch<{ testimonials: unknown[] }>(
      "/api/v1/testimonials",
      { method: "GET", cache: "no-store" }
    );
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ testimonials: [] }, { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await backendFetch<unknown>("/api/v1/testimonials", {
      method: "POST",
      body,
      cache: "no-store",
    });
    return NextResponse.json({ ok: true, testimonial: res }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to submit feedback.",
      },
      { status: 400 }
    );
  }
}
