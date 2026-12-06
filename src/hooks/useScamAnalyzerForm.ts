"use client";

import { useCallback, useRef, useState } from "react";
import type { SelectedImageData } from "@/components/ImageUploadPanel";
import { MAX_TEXT_LENGTH, MAX_URL_LENGTH } from "@/config/constants";
import type { SampleCase } from "@/config/samples";
import { useAnalysis } from "@/hooks/useAnalysis";
import type {
  AnalysisMode,
  AnalysisRequest,
  AnalysisUiState,
  OutputLanguage,
} from "@/lib/schemas/analysis";

export const ANALYZER_TABS: readonly { id: AnalysisMode; label: string }[] = [
  { id: "text", label: "Message / Email" },
  { id: "url", label: "Link / Website" },
  { id: "image", label: "Screenshot" },
];

interface FormValues {
  activeTab: AnalysisMode;
  messageText: string;
  urlText: string;
  selectedImage: SelectedImageData | null;
  imageContext: string;
  language: OutputLanguage;
}

type ValidationResult =
  { ok: true; request: AnalysisRequest; snapshot: string } | { ok: false; error: string };

function validateTextOrUrl(
  raw: string,
  mode: "text" | "url",
  language: OutputLanguage,
): ValidationResult {
  const trimmed = raw.trim();
  const limit = mode === "text" ? MAX_TEXT_LENGTH : MAX_URL_LENGTH;
  const label = mode === "text" ? "Message" : "URL";
  if (!trimmed) {
    return {
      ok: false,
      error:
        mode === "text"
          ? "Please paste an SMS, WhatsApp message, or email to check."
          : "Please enter a link or website address to check.",
    };
  }
  if (trimmed.length > limit) {
    return { ok: false, error: `${label} must be ${limit.toLocaleString()} characters or fewer.` };
  }
  const request: AnalysisRequest =
    mode === "text" ? { mode, text: trimmed, language } : { mode, url: trimmed, language };
  return { ok: true, request, snapshot: trimmed };
}

function validateTabInput(values: FormValues): ValidationResult {
  if (values.activeTab !== "image") {
    const raw = values.activeTab === "text" ? values.messageText : values.urlText;
    return validateTextOrUrl(raw, values.activeTab, values.language);
  }
  if (!values.selectedImage) {
    return { ok: false, error: "Please upload a PNG, JPG, or WebP screenshot first." };
  }
  return {
    ok: true,
    request: {
      mode: "image",
      imageBase64: values.selectedImage.base64,
      imageMimeType: values.selectedImage.mimeType,
      contextText: values.imageContext.trim() || undefined,
      language: values.language,
    },
    snapshot: values.imageContext.trim(),
  };
}

function getNextTabIndex(key: string, currentIdx: number, count: number): number | null {
  if (key === "ArrowRight") return (currentIdx + 1) % count;
  if (key === "ArrowLeft") return (currentIdx - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export interface ScamAnalyzerFormState extends FormValues {
  fieldError: string | null;
  state: AnalysisUiState;
  tabRefs: React.MutableRefObject<Record<AnalysisMode, HTMLButtonElement | null>>;
  switchTab: (tab: AnalysisMode) => void;
  setMessageText: (value: string) => void;
  setUrlText: (value: string) => void;
  setImageContext: (value: string) => void;
  setLanguage: (value: OutputLanguage) => void;
  handleImageChange: (img: SelectedImageData | null, err: string | null) => void;
  handleTabKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => void;
  handleSampleSelect: (sample: SampleCase) => void;
  handleClear: () => void;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const INITIAL_VALUES: FormValues = {
  activeTab: "text",
  messageText: "",
  urlText: "",
  selectedImage: null,
  imageContext: "",
  language: "en",
};

function useAnalyzerTabHandlers(
  setValues: React.Dispatch<React.SetStateAction<FormValues>>,
  setFieldError: React.Dispatch<React.SetStateAction<string | null>>,
  tabRefs: React.MutableRefObject<Record<AnalysisMode, HTMLButtonElement | null>>,
): Pick<ScamAnalyzerFormState, "switchTab" | "handleTabKeyDown" | "handleSampleSelect"> {
  const switchTab = useCallback(
    (tab: AnalysisMode) => {
      setValues((prev) => ({ ...prev, activeTab: tab }));
      setFieldError(null);
    },
    [setValues, setFieldError],
  );

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
      const nextIdx = getNextTabIndex(event.key, idx, ANALYZER_TABS.length);
      if (nextIdx === null) return;
      event.preventDefault();
      const target = ANALYZER_TABS[nextIdx];
      if (!target) return;
      switchTab(target.id);
      tabRefs.current[target.id]?.focus();
    },
    [switchTab, tabRefs],
  );

  const handleSampleSelect = useCallback(
    (sample: SampleCase) => {
      setFieldError(null);
      setValues((prev) =>
        sample.mode === "url"
          ? { ...prev, activeTab: "url", urlText: sample.content }
          : { ...prev, activeTab: "text", messageText: sample.content },
      );
    },
    [setValues, setFieldError],
  );

  return { switchTab, handleTabKeyDown, handleSampleSelect };
}

function buildFieldSetters(
  setValues: React.Dispatch<React.SetStateAction<FormValues>>,
  setFieldError: React.Dispatch<React.SetStateAction<string | null>>,
): Pick<
  ScamAnalyzerFormState,
  "setMessageText" | "setUrlText" | "setImageContext" | "setLanguage" | "handleImageChange"
> {
  return {
    setMessageText: (messageText) => {
      setValues((prev) => ({ ...prev, messageText }));
      setFieldError(null);
    },
    setUrlText: (urlText) => {
      setValues((prev) => ({ ...prev, urlText }));
      setFieldError(null);
    },
    setImageContext: (imageContext) => setValues((prev) => ({ ...prev, imageContext })),
    setLanguage: (language) => setValues((prev) => ({ ...prev, language })),
    handleImageChange: (selectedImage, err) => {
      setValues((prev) => ({ ...prev, selectedImage }));
      setFieldError(err);
    },
  };
}

const INITIAL_TAB_REFS: Record<AnalysisMode, HTMLButtonElement | null> = {
  text: null,
  url: null,
  image: null,
};

/**
 * Encapsulates input tab state, client-side validation, sample loading, and API submission for ScamAnalyzer.
 */
export function useScamAnalyzerForm(): ScamAnalyzerFormState {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const { state, analyze, clear } = useAnalysis();
  const tabRefs = useRef<Record<AnalysisMode, HTMLButtonElement | null>>({ ...INITIAL_TAB_REFS });
  const tabActions = useAnalyzerTabHandlers(setValues, setFieldError, tabRefs);
  const setters = buildFieldSetters(setValues, setFieldError);

  const handleClear = useCallback(() => {
    setValues((p) => ({ ...INITIAL_VALUES, activeTab: p.activeTab, language: p.language }));
    setFieldError(null);
    clear();
  }, [clear]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (state.status === "loading") return;
      const check = validateTabInput(values);
      if (!check.ok) return setFieldError(check.error);
      setFieldError(null);
      await analyze(check.request, check.snapshot);
    },
    [state.status, values, analyze],
  );

  return {
    ...values,
    fieldError,
    state,
    tabRefs,
    ...tabActions,
    ...setters,
    handleClear,
    handleSubmit,
  };
}
