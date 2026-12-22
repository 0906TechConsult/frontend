import { Suspense } from "react";
import type { Metadata } from "next";
import { ClientTransparencyView } from "@/components/client-portal/ClientTransparencyView";

export const metadata: Metadata = {
  title: "Client Transparency Portal | 0906 Technologies",
  description:
    "Live platform availability, resource consumption, engineering care updates, and executive reports.",
};

async function ClientPortalResolver({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ClientTransparencyView token={token} />;
}

export default function ClientTransparencyPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="min-h-screen bg-canvas text-light">
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-6 py-20 text-center text-xs text-light-muted">
            Loading transparency portal...
          </div>
        }
      >
        <ClientPortalResolver params={params} />
      </Suspense>
    </main>
  );
}
