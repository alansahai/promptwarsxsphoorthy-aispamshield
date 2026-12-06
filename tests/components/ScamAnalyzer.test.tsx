import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { LearnSection } from "@/components/LearnSection";
import { ResultCard } from "@/components/ResultCard";
import { ScamAnalyzer } from "@/components/ScamAnalyzer";
import { HONEST_DISCLAIMER } from "@/config/constants";
import type { AnalysisResult, Verdict } from "@/lib/schemas/analysis";

function makeResult(verdict: Verdict, score: number): AnalysisResult {
  return {
    riskScore: score,
    verdict,
    scamType: verdict === "Safe" ? "other" : "kyc_bank_impersonation",
    summary: `Summary for ${verdict}`,
    redFlags:
      verdict === "Safe"
        ? []
        : [
            {
              id: "flag-1",
              title: "Fake KYC link",
              severity: "critical",
              explanation: "Suspicious domain",
              evidence: "http://sbi-kyc-update.xyz/login",
              source: "both",
            },
          ],
    whatToDoNow: ["Verify inside your official bank app."],
    whatNotToDo: ["Do not share OTP or PIN."],
    ifAlreadyActed: ["Call 1930 immediately."],
    confidence: "high",
    source: verdict === "Suspicious" ? "rules_only" : "ai_plus_rules",
    language: "en",
    disclaimer: HONEST_DISCLAIMER,
  };
}

describe("ResultCard verdict states and evidence highlighting", () => {
  it.each<[Verdict, number]>([
    ["Safe", 5],
    ["Suspicious", 35],
    ["Likely Scam", 62],
    ["Dangerous", 92],
  ])("renders %s verdict with icon, text label, and meter value %i", (verdict, score) => {
    render(
      <ResultCard
        result={makeResult(verdict, score)}
        analyzedInput="Update at http://sbi-kyc-update.xyz/login now"
      />,
    );

    expect(screen.getByText(verdict)).toBeInTheDocument();
    const meter = screen.getByRole("meter", { name: /scam risk score/i });
    expect(meter).toHaveAttribute("aria-valuenow", String(score));
  });

  it("highlights exact quoted evidence in the original text safely with <mark>", () => {
    const { container } = render(
      <ResultCard
        result={makeResult("Dangerous", 90)}
        analyzedInput="Please verify at http://sbi-kyc-update.xyz/login today"
      />,
    );

    const marks = container.querySelectorAll("mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]?.textContent).toBe("http://sbi-kyc-update.xyz/login");
  });
});

describe("ScamAnalyzer interactions, keyboard navigation, samples, and states", () => {
  it("supports keyboard arrow navigation between tabs", async () => {
    const user = userEvent.setup();
    render(<ScamAnalyzer />);

    const msgTab = screen.getByRole("tab", { name: "Message / Email" });
    const urlTab = screen.getByRole("tab", { name: "Link / Website" });
    const imgTab = screen.getByRole("tab", { name: "Screenshot" });

    msgTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(urlTab).toHaveAttribute("aria-selected", "true");
    expect(urlTab).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(imgTab).toHaveAttribute("aria-selected", "true");
    expect(imgTab).toHaveFocus();

    await user.keyboard("{Home}");
    expect(msgTab).toHaveAttribute("aria-selected", "true");
  });

  it("populates input via sample buttons, analyzes, and clears state", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(makeResult("Dangerous", 92)), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<ScamAnalyzer />);

    await user.click(screen.getByRole("button", { name: "Bank KYC Blocked" }));
    const textarea = screen.getByLabelText(/paste the suspicious sms/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain("sbi-kyc-update.xyz");

    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByText("Dangerous")).toBeInTheDocument();
    });
    expect(screen.getByText("AI + rules")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(textarea.value).toBe("");
    expect(screen.queryByText("Dangerous")).not.toBeInTheDocument();

    fetchSpy.mockRestore();
  });

  it("renders accessible error state when API returns an error", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Too many analysis requests." }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<ScamAnalyzer />);
    await user.type(screen.getByLabelText(/paste the suspicious sms/i), "Test suspicious text");
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Too many analysis requests.");
    });

    fetchSpy.mockRestore();
  });

  it("marks localized Tamil/Hindi result cards with matching lang attribute", () => {
    const tamilResult: AnalysisResult = {
      ...makeResult("Likely Scam", 65),
      language: "ta",
    };
    render(<ResultCard result={tamilResult} analyzedInput="https://bit.ly/test" />);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("lang", "ta");
  });
});

describe("LearnSection", () => {
  it("renders all 5 golden safety rules and 8 top scam patterns", () => {
    render(<LearnSection />);
    expect(screen.getByText("5 Golden Safety Rules")).toBeInTheDocument();
    expect(screen.getByText("Top 8 Scam Patterns")).toBeInTheDocument();
    expect(screen.getByText("Rule 5")).toBeInTheDocument();
    expect(screen.getByText(/8\. Lookalike Links/i)).toBeInTheDocument();
  });
});
