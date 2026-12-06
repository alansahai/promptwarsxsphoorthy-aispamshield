import React from "react";
import { ShieldLogoIcon } from "@/components/Icons";
import { LearnSection } from "@/components/LearnSection";
import { ScamAnalyzer } from "@/components/ScamAnalyzer";
import { ThemeToggle } from "@/components/ThemeToggle";

function SiteHeader(): React.JSX.Element {
  return (
    <header className="border-b border-border-subtle bg-surface-elevated">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-accent text-brand-accent-text">
            <ShieldLogoIcon className="h-6 w-6" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-text-primary">
              AI Scam Shield
            </span>
            <span className="block text-xs text-text-secondary">Digital Safety Assistant</span>
          </div>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-2">
          <a
            href="#learn-section"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Learn
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function SiteFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-border-subtle bg-surface-elevated py-6 text-center text-xs text-text-secondary">
      <div className="mx-auto max-w-4xl space-y-1.5 px-4 sm:px-6">
        <p className="font-semibold text-text-primary">
          AI Scam Shield · Zero-storage, privacy-first scam analysis
        </p>
        <p>
          Emergency India Cyber Fraud Helpline: <strong>1930</strong> ·{" "}
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            cybercrime.gov.in
          </a>{" "}
          ·{" "}
          <a
            href="https://sancharsaathi.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            sancharsaathi.gov.in
          </a>
        </p>
      </div>
    </footer>
  );
}

/**
 * Server-rendered landing page keeping initial client JavaScript minimal.
 */
export default function HomePage(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl flex-1 space-y-10 px-4 py-8 sm:px-6"
      >
        <section className="space-y-2 text-center sm:text-left">
          <h1
            id="page-title"
            tabIndex={-1}
            className="text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl"
          >
            AI Scam Shield
          </h1>
          <p className="max-w-2xl text-base text-text-secondary sm:text-lg">
            Detect, explain, and prevent digital scams. Paste a suspicious message, link, or
            screenshot to see why it looks risky and what to do next.
          </p>
        </section>

        <ScamAnalyzer />
        <LearnSection />
      </main>

      <SiteFooter />
    </div>
  );
}
