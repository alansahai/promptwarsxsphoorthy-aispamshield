"use client";

import React, { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/Icons";

export const THEME_STORAGE_KEY = "ai-scam-shield-theme";
const THEME_CHANGE_EVENT = "ai-scam-shield-theme-change";

type ColorScheme = "light" | "dark";

function getSystemScheme(): ColorScheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredScheme(): ColorScheme | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applyMetaScheme(scheme: ColorScheme | null): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", scheme ?? "light dark");
}

function subscribeTheme(callback: () => void): () => void {
  const media =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  const handleStorage = (event: StorageEvent): void => {
    if (event.key !== THEME_STORAGE_KEY) return;
    applyMetaScheme(readStoredScheme());
    callback();
  };

  media?.addEventListener("change", callback);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    media?.removeEventListener("change", callback);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function persistThemeOverride(nextStored: ColorScheme | null): void {
  try {
    if (nextStored === null) window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, nextStored);
  } catch {
    // Ignore storage failures when site data is restricted.
  }
  applyMetaScheme(nextStored);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

function ThemeToggleContent({ showLight }: { showLight: boolean }): React.JSX.Element {
  return showLight ? (
    <>
      <SunIcon className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">Light</span>
    </>
  ) : (
    <>
      <MoonIcon className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">Dark</span>
    </>
  );
}

/**
 * Accessible theme toggle synced with `<meta name="color-scheme">` and system preferences.
 */
export function ThemeToggle(): React.JSX.Element {
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const scheme = useSyncExternalStore(
    subscribeTheme,
    () => readStoredScheme() ?? getSystemScheme(),
    () => "light",
  );
  const nextScheme: ColorScheme = scheme === "dark" ? "light" : "dark";
  const label = hydrated ? `Switch to ${nextScheme} theme` : "Toggle color theme";

  const handleToggle = (): void => {
    const sys = getSystemScheme();
    const target: ColorScheme = (readStoredScheme() ?? sys) === "dark" ? "light" : "dark";
    persistThemeOverride(target === sys ? null : target);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <ThemeToggleContent showLight={hydrated && scheme === "dark"} />
    </button>
  );
}
