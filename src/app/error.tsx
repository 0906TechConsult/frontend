"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center bg-canvas bg-crosshair-grid py-24 text-light">
      <Container className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-signal">
          Unexpected Error
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Something interrupted this page.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-light-muted">
          Please try reloading this view. If the issue persists, contact our
          team.
        </p>
        <div className="mt-8 flex justify-center">
          <Button onClick={reset} variant="primary" size="lg">
            Try again
          </Button>
        </div>
      </Container>
    </main>
  );
}
