"use client";

import { useCallback, useRef, useState } from "react";
import {
  AnalysisResultSchema,
  type AnalysisRequest,
  type AnalysisUiState,
} from "@/lib/schemas/analysis";

export interface UseAnalysisReturn {
  state: AnalysisUiState;
  analyze: (request: AnalysisRequest, inputSnapshot: string) => Promise<void>;
  clear: () => void;
}

function extractApiErrorMessage(payload: unknown, status: number): string {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return `Analysis failed (HTTP ${status}). Please try again.`;
}

async function submitAnalysisFetch(
  request: AnalysisRequest,
  signal: AbortSignal,
): Promise<{ ok: true; data: AnalysisUiState } | { ok: false; message: string }> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    return { ok: false, message: extractApiErrorMessage(payload, response.status) };
  }

  const parsed = AnalysisResultSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Received an unexpected response format. Please try again." };
  }

  return { ok: true, data: { status: "success", result: parsed.data, analyzedInput: "" } };
}

/**
 * Manages client-side scam analysis requests, cancellation, and response validation.
 */
export function useAnalysis(): UseAnalysisReturn {
  const [state, setState] = useState<AnalysisUiState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({ status: "idle" });
  }, []);

  const analyze = useCallback(async (request: AnalysisRequest, inputSnapshot: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ status: "loading" });

    try {
      const outcome = await submitAnalysisFetch(request, controller.signal);
      if (!outcome.ok) {
        setState({ status: "error", message: outcome.message });
        return;
      }
      if (outcome.data.status === "success") {
        setState({ ...outcome.data, analyzedInput: inputSnapshot });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setState({
        status: "error",
        message: "Unable to reach the analysis service. Please check your connection and retry.",
      });
    }
  }, []);

  return { state, analyze, clear };
}
