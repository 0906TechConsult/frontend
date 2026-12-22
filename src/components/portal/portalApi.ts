import type { InquiryStatus } from "@/lib/api/types";

let redirectingToLogin = false;

function handleSessionExpired() {
  if (typeof window === "undefined" || redirectingToLogin) return;
  redirectingToLogin = true;
  void fetch("/api/auth/logout", { method: "POST" }).finally(() => {
    window.location.replace("/portal/login?reason=timeout");
  });
}

export async function adminApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401) {
    handleSessionExpired();
    throw new Error("Session expired.");
  }
  const json = (await res.json()) as {
    ok?: boolean;
    data?: T;
    error?: string;
  };
  if (!res.ok || !json.ok) {
    if (json.error?.toLowerCase().includes("session expired")) {
      handleSessionExpired();
    }
    throw new Error(json.error ?? `Request failed (${res.status})`);
  }
  return json.data as T;
}

export const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: "border-signal/40 bg-signal-soft text-signal",
  reviewing: "border-amber-400/40 bg-amber-500/10 text-amber-300",
  contacted: "border-emerald/40 bg-emerald/10 text-emerald",
  archived: "border-line bg-canvas text-light-muted",
};
