import { NextResponse } from "next/server";
import { BackendApiError } from "./client";

/**
 * Converts a `BackendApiError` or unknown error into a consistent NextResponse JSON payload.
 */
export function bffErrorResponse(err: unknown, fallbackMessage = "Request failed") {
  if (err instanceof BackendApiError) {
    return NextResponse.json(
      {
        ok: false,
        error: err.message,
        code: err.code,
        fields: err.fields,
        requestId: err.requestId,
      },
      { status: err.status }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error: fallbackMessage,
      code: "UPSTREAM_UNAVAILABLE",
    },
    { status: 502 }
  );
}
