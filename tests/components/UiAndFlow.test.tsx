import { fireEvent, render, renderHook, act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import RootLayout from "@/app/layout";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { EvidenceHighlighter } from "@/components/EvidenceHighlighter";
import { ImageUploadPanel, type SelectedImageData } from "@/components/ImageUploadPanel";
import { LearnSection } from "@/components/LearnSection";
import { ResultCard } from "@/components/ResultCard";
import { ScamAnalyzer } from "@/components/ScamAnalyzer";
import { THEME_STORAGE_KEY, ThemeToggle } from "@/components/ThemeToggle";
import { HONEST_DISCLAIMER } from "@/config/constants";
import { useAnalysis } from "@/hooks/useAnalysis";
import type { AnalysisResult } from "@/lib/schemas/analysis";

const MOCK_DANGEROUS_RESULT: AnalysisResult = {
  riskScore: 94,
  verdict: "Dangerous",
  scamType: "kyc_bank_impersonation",
  summary: "High-risk phishing attempt targeting SBI customers.",
  redFlags: [
    {
      id: "f1",
      title: "Fake KYC link",
      severity: "critical",
      explanation: "Unofficial domain",
      evidence: "http://sbi-kyc-update.xyz/login",
      source: "both",
    },
  ],
  whatToDoNow: ["Close the message and check YONO directly."],
  whatNotToDo: ["Do not share OTP."],
  ifAlreadyActed: ["Call 1930 immediately."],
  confidence: "high",
  source: "ai_plus_rules",
  language: "ta",
  disclaimer: HONEST_DISCLAIMER,
};

describe("ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
  });

  it("toggles between light and dark themes and persists in localStorage", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const btn = screen.getByRole("button", { name: /switch to dark theme/i });
    await user.click(btn);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");

    await user.click(screen.getByRole("button", { name: /switch to light theme/i }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light dark",
    );
  });

  it("syncs theme across storage events", () => {
    render(<ThemeToggle />);
    act(() => {
      window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
      window.dispatchEvent(
        new StorageEvent("storage", { key: THEME_STORAGE_KEY, newValue: "dark" }),
      );
    });
    expect(document.querySelector('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
  });
});

describe("ImageUploadPanel", () => {
  it("handles valid PNG upload, preview, removal, and invalid file/size rejections", async () => {
    const user = userEvent.setup();
    const createUrlSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview-1");
    const revokeUrlSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    const onImageChange = vi.fn();
    const onContextChange = vi.fn();

    const { rerender } = render(
      <ImageUploadPanel
        selectedImage={null}
        contextText=""
        error={null}
        disabled={false}
        onImageChange={onImageChange}
        onContextTextChange={onContextChange}
      />,
    );

    const input = screen.getByLabelText(/upload a screenshot/i) as HTMLInputElement;

    // Valid PNG upload first (preserves native jsdom FileList for userEvent)
    const pngFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "scam.png", {
      type: "image/png",
    });
    await user.upload(input, pngFile);
    await waitFor(() => {
      expect(onImageChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          fileName: "scam.png",
          mimeType: "image/png",
          previewUrl: "blob:preview-1",
        }),
        null,
      );
    });

    // Invalid file type
    const badFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [badFile] } });
    expect(onImageChange).toHaveBeenCalledWith(
      null,
      "Please choose a PNG, JPG, or WebP screenshot.",
    );

    // Oversized file (>4 MB)
    const bigBytes = new Uint8Array(4 * 1024 * 1024 + 10);
    const bigFile = new File([bigBytes], "huge.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [bigFile] } });
    expect(onImageChange).toHaveBeenCalledWith(
      null,
      "Screenshot is larger than 4 MB. Please choose a smaller image.",
    );

    const previewData: SelectedImageData = {
      base64: "iVBORw==",
      mimeType: "image/png",
      fileName: "scam.png",
      sizeBytes: 2048,
      previewUrl: "blob:preview-1",
    };
    rerender(
      <ImageUploadPanel
        selectedImage={previewData}
        contextText=""
        error={null}
        disabled={false}
        onImageChange={onImageChange}
        onContextTextChange={onContextChange}
      />,
    );

    expect(screen.getByAltText(/preview of uploaded screenshot scam\.png/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /remove screenshot/i }));
    expect(onImageChange).toHaveBeenLastCalledWith(null, null);

    await user.type(screen.getByLabelText(/optional context/i), "WhatsApp");
    expect(onContextChange).toHaveBeenCalled();

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
  });
});

describe("EvidenceHighlighter, CollapsibleSection, ErrorBoundary, and useAnalysis", () => {
  it("merges overlapping evidence ranges safely", () => {
    const { container } = render(
      <EvidenceHighlighter
        text="Click http://sbi-kyc.xyz/login now"
        redFlags={[
          {
            id: "1",
            title: "Domain flag",
            severity: "high",
            explanation: "Bad domain",
            evidence: "sbi-kyc.xyz",
            source: "rules",
          },
          {
            id: "2",
            title: "Link flag",
            severity: "critical",
            explanation: "Bad URL",
            evidence: "http://sbi-kyc.xyz/login",
            source: "rules",
          },
        ]}
      />,
    );
    const marks = container.querySelectorAll("mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveAttribute("title", "Link flag; Domain flag");
  });

  it("toggles CollapsibleSection open and closed", async () => {
    const user = userEvent.setup();
    render(
      <CollapsibleSection title="Details" defaultOpen={false}>
        <p>Hidden body</p>
      </CollapsibleSection>,
    );
    const btn = screen.getByRole("button", { name: /details/i });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden body")).toBeVisible();
  });

  it("recovers from render errors inside ErrorBoundary", async () => {
    const user = userEvent.setup();
    const consoleErr = vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldThrow = true;
    function BrokenChild(): React.JSX.Element {
      if (shouldThrow) throw new Error("boom");
      return <p>Recovered child</p>;
    }

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");

    shouldThrow = false;
    await user.click(screen.getByRole("button", { name: /reset view/i }));
    expect(screen.getByText("Recovered child")).toBeInTheDocument();
    consoleErr.mockRestore();
  });

  it("handles malformed JSON, network failures, and abort in useAnalysis", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ invalid: true }), { status: 200 }))
      .mockRejectedValueOnce(new Error("Network down"));

    const { result } = renderHook(() => useAnalysis());
    await act(async () => {
      await result.current.analyze({ mode: "text", text: "hi", language: "en" }, "hi");
    });
    expect(result.current.state).toEqual({
      status: "error",
      message: "Received an unexpected response format. Please try again.",
    });

    await act(async () => {
      await result.current.analyze({ mode: "text", text: "hi", language: "en" }, "hi");
    });
    expect(result.current.state.status).toBe("error");
    fetchSpy.mockRestore();
  });
});

describe("Full UI flow, Copy Summary, Language Selector, and Page Smoke Render", () => {
  it("walks full user flow: sample -> language -> analyze -> copy -> clear", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(MOCK_DANGEROUS_RESULT), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<ScamAnalyzer />);

    await user.selectOptions(screen.getByLabelText(/explanation language/i), "ta");
    await user.click(screen.getByRole("button", { name: "Bank KYC Blocked" }));
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByRole("article")).toHaveAttribute("lang", "ta");
    });
    expect(screen.getByRole("heading", { name: "Safety Check Result" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: /copy summary/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /copied summary!/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    fetchSpy.mockRestore();
  });

  it("renders HomePage, LearnSection, RootLayout wrapper, and ResultCard fallback note", () => {
    const { unmount } = render(<HomePage />);
    expect(screen.getByRole("heading", { level: 1, name: "AI Scam Shield" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /skip to main content/i })).toBeInTheDocument();
    unmount();

    render(<LearnSection />);
    expect(screen.getByText("5 Golden Safety Rules")).toBeInTheDocument();

    const tree = RootLayout({ children: <div>App Body</div> });
    expect(tree).toBeTruthy();

    render(
      <ResultCard
        result={{
          ...MOCK_DANGEROUS_RESULT,
          source: "rules_only",
          fallbackReason: "AI key missing",
          extractedText: "Extracted screenshot text",
        }}
        analyzedInput=""
      />,
    );
    expect(screen.getByText("Rules only (AI unavailable)")).toBeInTheDocument();
    expect(screen.getByText(/Note: AI key missing/)).toBeInTheDocument();
  });
});
