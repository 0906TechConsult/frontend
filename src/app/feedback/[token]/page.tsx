import { Suspense } from "react";
import type { Metadata } from "next";
import { ClientFeedbackForm } from "@/components/feedback/ClientFeedbackForm";

export const metadata: Metadata = {
  title: "Share Client Feedback | 0906 Technologies",
  description:
    "Submit verified feedback about your project with 0906 Technologies.",
};

async function FeedbackResolver({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ClientFeedbackForm token={token} />;
}

export default function ClientFeedbackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="min-h-screen bg-canvas px-4 py-14 text-light sm:px-6 lg:py-20">
      <Suspense
        fallback={
          <div className="mx-auto max-w-xl text-center text-xs text-light-muted">
            Loading feedback form...
          </div>
        }
      >
        <FeedbackResolver params={params} />
      </Suspense>
    </main>
  );
}
