import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "0906-technologies-frontend",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
