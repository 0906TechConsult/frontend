import type { ApiEnvelope } from "./types";

export class BackendApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;
  requestId?: string;

  constructor(
    status: number,
    code: string,
    message: string,
    fields?: Record<string, string>,
    requestId?: string
  ) {
    super(message);
    this.name = "BackendApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.requestId = requestId;
  }
}

export function getBackendBaseUrl(): string {
  const raw =
    process.env.BACKEND_URL ||
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080";
  return raw.replace(/\/+$/, "");
}

export interface BackendFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string;
  timeoutMs?: number;
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
}

/**
 * Typed server-side HTTP client for the Go backend.
 * Automatically unwraps the standard `{ data, error }` envelope and throws `BackendApiError`.
 */
export async function backendFetch<T>(
  path: string,
  options: BackendFetchOptions = {}
): Promise<T> {
  const {
    body,
    token,
    timeoutMs = 8000,
    headers: customHeaders,
    ...rest
  } = options;

  const url = `${getBackendBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(customHeaders);

  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: rest.signal ?? AbortSignal.timeout(timeoutMs),
  });

  const text = await res.text();
  let parsed: ApiEnvelope<T> | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      if (!res.ok) {
        throw new BackendApiError(
          res.status,
          "INVALID_RESPONSE",
          `Backend returned HTTP ${res.status}`
        );
      }
      throw new BackendApiError(
        502,
        "INVALID_JSON",
        "Backend returned malformed JSON"
      );
    }
  }

  if (!res.ok) {
    const errBody = parsed?.error;
    throw new BackendApiError(
      res.status,
      errBody?.code || "BACKEND_ERROR",
      errBody?.message || `Backend request failed (${res.status})`,
      errBody?.fields,
      errBody?.request_id
    );
  }

  if (!parsed || parsed.data === undefined) {
    return undefined as T;
  }

  return parsed.data;
}
