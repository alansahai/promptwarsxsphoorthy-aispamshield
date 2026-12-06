"use client";

import React, { useId } from "react";
import { MAX_TEXT_LENGTH, MAX_URL_LENGTH, SUPPORTED_LANGUAGES } from "@/config/constants";
import { ANALYZER_TABS } from "@/hooks/useScamAnalyzerForm";
import type { AnalysisMode, OutputLanguage } from "@/lib/schemas/analysis";

function FieldContainer({
  label,
  hint,
  error,
  children,
}: {
  label: React.ReactNode;
  hint: string;
  error: string | null;
  children: (ids: { hintId: string; errorId: string }) => React.ReactNode;
}): React.JSX.Element {
  const hintId = useId();
  const errorId = useId();
  return (
    <div>
      {label}
      <p id={hintId} className="mt-1 text-xs text-text-secondary">
        {hint}
      </p>
      {children({ hintId, errorId })}
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-danger-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Accessible explanation language dropdown.
 */
export function LanguageSelect({
  language,
  disabled,
  onChange,
}: {
  language: OutputLanguage;
  disabled: boolean;
  onChange: (value: OutputLanguage) => void;
}): React.JSX.Element {
  const selectId = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={selectId} className="text-xs font-semibold text-text-secondary">
        Explanation language
      </label>
      <select
        id={selectId}
        name="language"
        value={language}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as OutputLanguage)}
        className="min-h-[44px] rounded-lg border border-border-strong bg-surface-muted px-3 py-1.5 text-sm font-medium text-text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label} ({lang.nativeLabel})
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * WAI-ARIA tablist supporting arrow-key, Home, and End navigation.
 */
export function InputTabs({
  activeTab,
  tabRefs,
  onSelect,
  onKeyDown,
}: {
  activeTab: AnalysisMode;
  tabRefs: React.MutableRefObject<Record<AnalysisMode, HTMLButtonElement | null>>;
  onSelect: (tab: AnalysisMode) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => void;
}): React.JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="Input type"
      className="mt-5 flex overflow-x-auto border-b border-border-subtle"
    >
      {ANALYZER_TABS.map((tab, idx) => (
        <button
          key={tab.id}
          ref={(el) => {
            tabRefs.current[tab.id] = el;
          }}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={activeTab === tab.id}
          tabIndex={activeTab === tab.id ? 0 : -1}
          onClick={() => onSelect(tab.id)}
          onKeyDown={(e) => onKeyDown(e, idx)}
          className="relative min-h-[44px] flex-none whitespace-nowrap px-4 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus-ring aria-selected:border-b-3 aria-selected:border-brand-accent aria-selected:text-brand-accent"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Message/Email textarea panel with accessible label, hint, and error announcement.
 */
export function TextInputPanel({
  value,
  disabled,
  error,
  onChange,
}: {
  value: string;
  disabled: boolean;
  error: string | null;
  onChange: (value: string) => void;
}): React.JSX.Element {
  const inputId = useId();
  return (
    <FieldContainer
      label={
        <label htmlFor={inputId} className="block text-sm font-semibold text-text-primary">
          Paste the suspicious SMS, WhatsApp message, or email
        </label>
      }
      hint={`Up to ${MAX_TEXT_LENGTH.toLocaleString()} characters. Do not edit out links—checking the exact text helps highlight specific red flags.`}
      error={error}
    >
      {({ hintId, errorId }) => (
        <textarea
          id={inputId}
          name="messageText"
          rows={5}
          maxLength={MAX_TEXT_LENGTH}
          disabled={disabled}
          value={value}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Example: Dear customer, your bank KYC is expired. Click http://... to avoid account block."
          className="mt-2 w-full rounded-xl border border-border-strong bg-surface-muted p-3.5 text-base text-text-primary placeholder:text-text-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        />
      )}
    </FieldContainer>
  );
}

const URL_INPUT_CLASS =
  "mt-2 min-h-[48px] w-full rounded-xl border border-border-strong bg-surface-muted px-3.5 py-2.5 text-base text-text-primary placeholder:text-text-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function UrlFieldInput(props: {
  id: string;
  value: string;
  disabled: boolean;
  describedBy: string;
  hasError: boolean;
  onChange: (value: string) => void;
}): React.JSX.Element {
  return (
    <input
      id={props.id}
      name="urlInput"
      type="url"
      maxLength={MAX_URL_LENGTH}
      disabled={props.disabled}
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      value={props.value}
      aria-describedby={props.describedBy}
      aria-invalid={props.hasError}
      onChange={(e) => props.onChange(e.target.value)}
      placeholder="https://example-verify-kyc.xyz/login"
      className={URL_INPUT_CLASS}
    />
  );
}

/**
 * Link/Website URL input panel with autocorrect disabled and offline-only assurance.
 */
export function UrlInputPanel(props: {
  value: string;
  disabled: boolean;
  error: string | null;
  onChange: (value: string) => void;
}): React.JSX.Element {
  const inputId = useId();
  return (
    <FieldContainer
      label={
        <label htmlFor={inputId} className="block text-sm font-semibold text-text-primary">
          Paste the link or website address (we never open or visit it)
        </label>
      }
      hint="Analyzed offline by string inspection—zero network requests to the suspicious link."
      error={props.error}
    >
      {({ hintId, errorId }) => (
        <UrlFieldInput
          id={inputId}
          value={props.value}
          disabled={props.disabled}
          describedBy={props.error ? `${hintId} ${errorId}` : hintId}
          hasError={Boolean(props.error)}
          onChange={props.onChange}
        />
      )}
    </FieldContainer>
  );
}
