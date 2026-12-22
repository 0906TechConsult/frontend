"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ManagedPlatform } from "@/lib/api/types";
import { cn } from "@/lib/cn";

interface FxResponse {
  rate: number;
  source: "live" | "fallback";
  updated_at: string;
}

const TOKEN_PACKS = [
  { id: "pack-10k", tokens: 10000, label: "Starter Pack", priceUsd: 15 },
  { id: "pack-50k", tokens: 50000, label: "Growth Pack", priceUsd: 59 },
  { id: "pack-100k", tokens: 100000, label: "Enterprise Pack", priceUsd: 99 },
];

export function EmailTokenCheckoutCard({
  platforms = [],
  onCheckout,
}: {
  platforms?: ManagedPlatform[];
  onCheckout?: (pack: {
    platformId: string;
    platformName: string;
    label: string;
    tokens: number;
    priceUsd: number;
    priceNgn: number;
  }) => void;
}) {
  const [selectedId, setSelectedId] = useState("pack-50k");
  const [platformId, setPlatformId] = useState(platforms[0]?.id ?? "");
  const [usdToNgn, setUsdToNgn] = useState<number>(1600);
  const [fxSource, setFxSource] = useState<"live" | "fallback">("fallback");

  const effectivePlatformId = platformId || platforms[0]?.id || "";
  const selectedPlatform = platforms.find((p) => p.id === effectivePlatformId);

  useEffect(() => {
    let active = true;
    fetch("/api/fx?from=USD&to=NGN&amount=1")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FxResponse | null) => {
        if (!active || !data?.rate) return;
        setUsdToNgn(data.rate);
        setFxSource(data.source);
      })
      .catch(() => {
        // Keep fallback indicator
      });
    return () => {
      active = false;
    };
  }, []);

  const selected =
    TOKEN_PACKS.find((p) => p.id === selectedId) ?? TOKEN_PACKS[1];
  const priceNgn = Math.round(selected.priceUsd * usdToNgn);

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-light">
            Email Token Quota &amp; Top-Up (USD ⇄ NGN)
          </h3>
          <p className="mt-0.5 text-xs text-light-muted">
            Transparent bulk email metering for retainers. When tokens are
            exhausted, top up instantly in USD or converted NGN.
          </p>
        </div>
        <span className="rounded-full border border-line bg-canvas px-2.5 py-1 font-mono text-[10px] text-light-muted">
          $1 = ₦{usdToNgn.toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
          ({fxSource === "live" ? "Live FX" : "Est. Rate"})
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {TOKEN_PACKS.map((pack) => {
          const active = pack.id === selectedId;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => setSelectedId(pack.id)}
              className={cn(
                "cursor-pointer rounded-xl border p-4 text-left transition-colors",
                active
                  ? "border-signal bg-signal-soft"
                  : "border-line bg-canvas hover:border-signal/60"
              )}
            >
              <p className="font-mono text-[10px] uppercase text-light-muted">
                {pack.label}
              </p>
              <p className="mt-1 text-base font-semibold text-light">
                {pack.tokens.toLocaleString()} tokens
              </p>
              <p className="mt-1 font-mono text-xs text-signal">
                ${pack.priceUsd} USD • ₦
                {Math.round(pack.priceUsd * usdToNgn).toLocaleString()}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
            Target Live Platform (Zero Shared Pool)
          </span>
          {platforms.length === 0 ? (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              Register a live platform under <strong>Platforms &amp; Portals</strong> first so tokens are scoped directly to that project.
            </p>
          ) : (
            <select
              value={effectivePlatformId}
              onChange={(e) => setPlatformId(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none sm:max-w-sm"
            >
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.client_name} ({p.base_url})
                </option>
              ))}
            </select>
          )}
        </label>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-light-muted">
          Selected:{" "}
          <span className="font-semibold text-light">
            {selected.tokens.toLocaleString()} email tokens
          </span>{" "}
          — <span className="font-mono text-light">${selected.priceUsd} USD</span>{" "}
          / <span className="font-mono text-light">₦{priceNgn.toLocaleString()}</span>
        </p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!selectedPlatform}
          onClick={() => {
            if (!selectedPlatform) return;
            onCheckout?.({
              platformId: selectedPlatform.id,
              platformName: selectedPlatform.client_name,
              label: selected.label,
              tokens: selected.tokens,
              priceUsd: selected.priceUsd,
              priceNgn,
            });
          }}
        >
          Request Token Top-Up
        </Button>
      </div>
    </section>
  );
}
