import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PortalDashboard } from "@/components/portal/PortalDashboard";
import { getServerTokens, tryRefreshTokens } from "@/lib/api/auth-cookies";
import { backendFetch } from "@/lib/api/client";
import type { AuthUser } from "@/lib/api/types";

async function resolveSessionUser(): Promise<AuthUser | null> {
  const { accessToken, refreshToken } = await getServerTokens();
  if (!accessToken && !refreshToken) return null;

  if (accessToken) {
    try {
      return await backendFetch<AuthUser>("/api/v1/auth/me", {
        method: "GET",
        token: accessToken,
        cache: "no-store",
      });
    } catch {
      // Fall through to refresh attempt
    }
  }

  if (refreshToken) {
    const pair = await tryRefreshTokens(refreshToken);
    if (pair?.user) return pair.user;
  }

  return null;
}

async function AuthenticatedPortal() {
  await connection();
  const user = await resolveSessionUser();
  if (!user) {
    redirect("/portal/login");
  }
  return <PortalDashboard user={user} />;
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center bg-canvas font-mono text-xs text-light-muted">
          Verifying 0906 Portal session...
        </div>
      }
    >
      <AuthenticatedPortal />
    </Suspense>
  );
}
