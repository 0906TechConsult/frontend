"use client";

import { useState } from "react";
import {
  applyThemePreference,
  getThemePreference,
  type ThemePreference,
} from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";

const APPEARANCE_OPTIONS: {
  id: ThemePreference;
  label: string;
  description: string;
}[] = [
  {
    id: "light",
    label: "Light",
    description: "Crisp daylight workspace",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Midnight plum-slate",
  },
  {
    id: "system",
    label: "System",
    description: "Match device setting",
  },
];

export function AppearanceTab() {
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    getThemePreference()
  );

  return (
    <section className="rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold text-light">Appearance</h2>
        <p className="mt-1 text-sm text-light-muted">
          Choose how the admin portal looks on this device.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {APPEARANCE_OPTIONS.map((option) => {
            const selected = themePref === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setThemePref(option.id);
                  applyThemePreference(option.id);
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-all",
                  selected
                    ? "border-signal bg-signal-soft"
                    : "border-line bg-canvas hover:border-signal/60 hover:bg-hover-surface"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-light">
                    {option.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 w-2.5 rounded-full border",
                      selected
                        ? "border-signal bg-signal"
                        : "border-line-strong bg-transparent"
                    )}
                  />
                </div>
                <span className="mt-1.5 text-xs text-light-muted">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
