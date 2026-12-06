# AI Scam Shield — Detect, Explain & Prevent Digital Scams

AI Scam Shield is a privacy-first, deploy-ready Next.js web application that inspects suspicious SMS/WhatsApp messages, emails, URLs, and screenshots to detect digital scams, explain _why_ they look risky in plain language, and guide users toward safe next steps.

## Architecture

```mermaid
flowchart LR
  User["User Browser (Message / URL / Screenshot)"] -->|"POST /api/analyze"| API["Next.js Route Handler"]
  API --> RL["Sliding-Window Rate Limiter (15 req/min)"]
  RL --> VAL["Zod + Magic-Byte Validator"]
  VAL --> CACHE["In-Memory LRU Cache (SHA-256 Key)"]
  CACHE -->|"Cache Miss"| HEUR["Deterministic Heuristic Engine (Text + String-Only URL)"]
  HEUR -->|"Pre-check Result"| GEM["Google Gemini (@google/genai, 20s Timeout)"]
  GEM -->|"Structured JSON + Retry"| MERGE["Calibrated Score & Flag Merger"]
  GEM -.->|"Key Missing / Error / Timeout"| MERGE
  MERGE -->|"AI + rules OR rules only"| User
```

## Key Features

- **Multi-Modal Input Tabs**: Check **Message / Email** (up to 5,000 chars), **Link / Website** (up to 2,048 chars, string-only analysis), or **Screenshot** (PNG/JPG/WebP up to 4 MB).
- **Calibrated Risk Assessment**: 0–100 risk score, icon + text + color verdicts (`Safe`, `Suspicious`, `Likely Scam`, `Dangerous`), scam category classification, and confidence level.
- **Evidence Highlighting**: Quotes exact suspicious phrases/domains and highlights them directly inside the original text using safe React nodes.
- **Hybrid AI + Deterministic Engine**: Local TypeScript heuristics always run first before calling Gemini and seamlessly serve a complete `Rules only (AI unavailable)` result (localized in English, Tamil, or Hindi) if the API key is missing or Gemini fails/times out.
- **Multilingual Explanations**: Outputs explanations and guidance in **English**, **Tamil (தமிழ்)**, or **Hindi (हिन्दी)** for both AI and rules-only fallback results.
- **India Reporting Resources**: Config-driven guidance for **Bank immediate reporting**, **Helpline 1930**, **cybercrime.gov.in**, and **sancharsaathi.gov.in**.
- **Built-in Education & Instant Testing**: 6 one-click **Try a sample** cases (5 scams + 1 legitimate bank OTP alert) and a server-rendered **Learn** guide covering the top 8 scam patterns and 5 golden safety rules using native `<details>`/`<summary>`.
- **Privacy-First**: No database, no accounts, no logging of user inputs, and one-click **Clear** wipes memory.

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and set `GEMINI_API_KEY`. (If left blank, the app still runs cleanly in deterministic `rules only` mode.)

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable                | Required    | Default            | Description                                                         |
| ----------------------- | ----------- | ------------------ | ------------------------------------------------------------------- |
| `GEMINI_API_KEY`        | Recommended | `""`               | Google Gemini API key from Google AI Studio. Server-side only.      |
| `GEMINI_MODEL`          | Optional    | `gemini-2.5-flash` | Primary Gemini model ID (verified live against Gemini API).         |
| `GEMINI_FALLBACK_MODEL` | Optional    | `gemini-3.8-flash` | Secondary Gemini model tried automatically if `GEMINI_MODEL` fails. |

## Verification & Testing

```bash
npm run lint          # ESLint (next/core-web-vitals + typescript-eslint strict, 0 warnings)
npm run typecheck     # TypeScript strict check
npm run test          # Vitest unit, API route, fixture, and component tests
npm run test:coverage # Coverage report across src
npm run format:check  # Prettier formatting check
npm run build         # Production Next.js build
```

## Design Decisions

- **Model Default (`gemini-2.5-flash`) + Fallback (`gemini-3.8-flash`)**: Verified `gemini-2.5-flash` live with `thinkingBudget: 0` for fast structured JSON output in serverless deployments; if `GEMINI_MODEL` is overridden or fails, `analyzeWithGemini` falls back to `GEMINI_FALLBACK_MODEL` (default `gemini-3.8-flash`) before degrading to `Rules only (AI unavailable)`.
- **Zero-Fetch URL Inspection**: URLs are never fetched or resolved server-side to eliminate SSRF and malware exposure; analysis relies on Punycode/Unicode homograph checks, IP-host detection, Damerau-Levenshtein brand typosquatting, `@` userinfo tricks, shortener detection, and suspicious TLD/path rules.
- **Anti-False-Positive Calibration**: Defensive OTP advice (e.g., _"Do NOT share this OTP with anyone"_) is explicitly distinguished from credential-solicitation patterns so legitimate bank alerts stay `Safe`.
- **Accessibility & Performance**: Semantic landmarks, keyboard arrow-key tablist navigation, `light-dark()` + `prefers-color-scheme` + manual theme toggle, `aria-live="polite"` announcements with focus moved to the result heading, lazy-loaded screenshot uploader, Server Component Learn section, zero external font requests, and verified Lighthouse scores (Mobile & Desktop: Performance 100, Accessibility 100, Best Practices 96, SEO 100; Dark-mode Accessibility 100).

## Security Notes

See [SECURITY.md](./SECURITY.md) for the threat model, CSP/HSTS headers, magic-byte validation, prompt-injection defense, and rate-limiting details.

## Deploy to Vercel

See [DEPLOY.md](./DEPLOY.md) for exact step-by-step instructions.

## Limitations

- Automated analysis is guidance, not a guarantee of safety; new or bespoke social-engineering tactics may not trigger every deterministic rule when AI is offline.
- Screenshot visual inspection requires `GEMINI_API_KEY` because deterministic heuristics cannot perform OCR without an AI vision model.
- Rate limiting and caching use process memory, which is per-instance in serverless deployments.
