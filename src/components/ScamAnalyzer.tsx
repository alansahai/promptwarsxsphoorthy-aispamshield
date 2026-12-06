"use client";

import dynamic from "next/dynamic";
import React from "react";
import { ActionBar, SampleButtons } from "@/components/analyzer/AnalyzerActions";
import {
  InputTabs,
  LanguageSelect,
  TextInputPanel,
  UrlInputPanel,
} from "@/components/analyzer/AnalyzerPanels";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ResultCard } from "@/components/ResultCard";
import { type ScamAnalyzerFormState, useScamAnalyzerForm } from "@/hooks/useScamAnalyzerForm";
import type { AnalysisUiState } from "@/lib/schemas/analysis";

const LazyImageUploadPanel = dynamic(
  () => import("@/components/ImageUploadPanel").then((mod) => mod.ImageUploadPanel),
  {
    loading: () => (
      <div className="rounded-xl border border-border-subtle bg-surface-muted p-4 text-sm text-text-secondary">
        Loading screenshot uploader...
      </div>
    ),
  },
);

function AnalyzerTabPanels({
  form,
  isLoading,
}: {
  form: ScamAnalyzerFormState;
  isLoading: boolean;
}): React.JSX.Element {
  return (
    <>
      <div role="tabpanel" aria-labelledby="tab-text" hidden={form.activeTab !== "text"}>
        <TextInputPanel
          value={form.messageText}
          disabled={isLoading}
          error={form.activeTab === "text" ? form.fieldError : null}
          onChange={form.setMessageText}
        />
      </div>
      <div role="tabpanel" aria-labelledby="tab-url" hidden={form.activeTab !== "url"}>
        <UrlInputPanel
          value={form.urlText}
          disabled={isLoading}
          error={form.activeTab === "url" ? form.fieldError : null}
          onChange={form.setUrlText}
        />
      </div>
      <div role="tabpanel" aria-labelledby="tab-image" hidden={form.activeTab !== "image"}>
        {form.activeTab === "image" ? (
          <LazyImageUploadPanel
            selectedImage={form.selectedImage}
            contextText={form.imageContext}
            error={form.fieldError}
            disabled={isLoading}
            onImageChange={form.handleImageChange}
            onContextTextChange={form.setImageContext}
          />
        ) : null}
      </div>
    </>
  );
}

function AnalysisStatusRegion({ state }: { state: AnalysisUiState }): React.JSX.Element {
  return (
    <div aria-live="polite" aria-atomic="true" className="space-y-4">
      {state.status === "loading" ? (
        <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6">
          <p className="text-base font-semibold text-text-primary">
            Inspecting for scam indicators...
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            Running deterministic safety rules and AI explanation checks.
          </p>
          <progress aria-label="Analysis in progress" className="mt-3 h-2 w-full" />
        </div>
      ) : null}
      {state.status === "error" ? (
        <div
          role="alert"
          className="rounded-2xl border border-danger-border bg-danger-soft p-5 text-danger-text"
        >
          <h2 className="text-base font-bold">Could not complete check</h2>
          <p className="mt-1 text-sm">{state.message}</p>
        </div>
      ) : null}
      {state.status === "success" ? (
        <ResultCard result={state.result} analyzedInput={state.analyzedInput} />
      ) : null}
    </div>
  );
}

function PrivacyNotice(): React.JSX.Element {
  return (
    <p className="rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-xs text-text-secondary">
      <strong className="text-text-primary">Privacy-first: </strong>
      No database, no accounts, and no logging of your content. Messages, links, and screenshots are
      processed in memory and discarded immediately.
    </p>
  );
}

function CheckerHeader({
  language,
  isLoading,
  onLanguageChange,
}: {
  language: ScamAnalyzerFormState["language"];
  isLoading: boolean;
  onLanguageChange: ScamAnalyzerFormState["setLanguage"];
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="checker-heading" className="text-xl font-bold text-text-primary">
        Check a Message, Link, or Screenshot
      </h2>
      <LanguageSelect language={language} disabled={isLoading} onChange={onLanguageChange} />
    </div>
  );
}

/**
 * Interactive scam checking workspace with accessible tabs, sample quick-fillers,
 * language selection, privacy notice, and live-announced results.
 */
export function ScamAnalyzer(): React.JSX.Element {
  const form = useScamAnalyzerForm();
  const isLoading = form.state.status === "loading";

  return (
    <ErrorBoundary>
      <div className="space-y-8">
        <section
          aria-labelledby="checker-heading"
          className="rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm sm:p-7"
        >
          <CheckerHeader
            language={form.language}
            isLoading={isLoading}
            onLanguageChange={form.setLanguage}
          />
          <InputTabs
            activeTab={form.activeTab}
            tabRefs={form.tabRefs}
            onSelect={form.switchTab}
            onKeyDown={form.handleTabKeyDown}
          />
          <form
            onSubmit={(e) => void form.handleSubmit(e)}
            aria-busy={isLoading}
            className="mt-5 space-y-5"
            noValidate
          >
            <AnalyzerTabPanels form={form} isLoading={isLoading} />
            <ActionBar isLoading={isLoading} onClear={form.handleClear} />
            <SampleButtons disabled={isLoading} onSelect={form.handleSampleSelect} />
            <PrivacyNotice />
          </form>
        </section>
        <AnalysisStatusRegion state={form.state} />
      </div>
    </ErrorBoundary>
  );
}
