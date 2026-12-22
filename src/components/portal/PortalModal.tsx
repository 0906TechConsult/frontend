"use client";

import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface PortalModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  eyebrow?: string;
  children?: ReactNode;
  maxWidthClass?: string;
}

export function PortalModal({
  open,
  onClose,
  title,
  description,
  eyebrow,
  children,
  maxWidthClass = "max-w-md",
}: PortalModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink/65 backdrop-blur-xs"
      />
      <div
        className={cn(
          "panel-fade-in relative z-10 w-full rounded-2xl border border-line-strong bg-surface p-6 shadow-xl sm:p-7",
          maxWidthClass
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="font-mono text-[10px] font-semibold tracking-widest text-signal uppercase">
                {eyebrow}
              </p>
            )}
            <h2
              id="portal-modal-title"
              className="mt-1 text-lg font-semibold tracking-tight text-light"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1.5 text-xs leading-relaxed text-light-muted sm:text-sm">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-xs text-light-muted transition-colors hover:border-line-strong hover:text-light"
          >
            ✕
          </button>
        </div>

        {children && <div className="mt-5">{children}</div>}
      </div>
    </div>
  );
}

interface ConfirmActionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
}

export function ConfirmActionModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  loading = false,
}: ConfirmActionModalProps) {
  return (
    <PortalModal
      open={open}
      onClose={onClose}
      eyebrow={tone === "danger" ? "Action Confirmation" : "Confirm Action"}
      title={title}
      description={description}
    >
      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={loading}
        >
          {cancelLabel}
        </Button>
        <button
          type="button"
          disabled={loading}
          onClick={() => void onConfirm()}
          className={cn(
            "cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50",
            tone === "danger" ? "bg-rose-600" : "bg-signal"
          )}
        >
          {loading ? "Processing..." : confirmLabel}
        </button>
      </div>
    </PortalModal>
  );
}
