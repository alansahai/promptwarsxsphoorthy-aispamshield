# Hackathon Submission — AI Scam Shield

## Project Summary (150 words)

**AI Scam Shield** is a privacy-first web application that helps everyday users—especially non-technical users and elderly family members—detect, understand, and prevent digital scams across SMS, WhatsApp messages, emails, links, and screenshots. When a user submits suspicious content, a deterministic TypeScript heuristic engine first inspects the text and URL strings completely offline—catching OTP/PIN requests, UPI collect traps, fake KYC threats, brand typosquatting, homograph domains, and `@` link tricks without ever visiting dangerous URLs. When configured, Google Gemini enriches the analysis with plain-language explanations, multimodal screenshot inspection, and localized guidance in English, Tamil, or Hindi. If AI is unavailable or unconfigured, the app gracefully degrades to rules-only mode. Every result highlights exact quoted evidence, provides clear "What to do" / "What NOT to do" checklists, and connects Indian citizens directly to Helpline 1930, `cybercrime.gov.in`, and `sancharsaathi.gov.in` with zero data stored.

## Key Features

- **3-Way Scam Inspector**: Analyze **Messages / Emails**, **Links / Websites** (string-only, zero SSRF), and **Screenshots** (PNG/JPG/WebP up to 4 MB via Gemini Vision).
- **Hybrid AI + Deterministic Rules Engine**: Local heuristic engine runs first and merges with Google Gemini structured JSON output, with automatic `Rules only (AI unavailable)` fallback (also localized in Tamil and Hindi).
- **Explainable Evidence Highlighting**: Exact quoted red flags highlighted directly in the checked text via safe React nodes, paired with a calibrated 0–100 Risk Gauge and icon+text+color verdict badges.
- **Actionable Recovery & India Reporting**: Ordered action plans, recovery steps if you already clicked/paid, and one-click access to Helpline **1930**, `cybercrime.gov.in`, and `sancharsaathi.gov.in`.
- **Multilingual & Accessible (WCAG 2.2 AA)**: Output explanations in English, Tamil, and Hindi; full keyboard navigation, light/dark themes, and instant "Try a sample" buttons.
- **Zero-Storage Privacy**: No database, no accounts, no user content logging.

## Tech Stack

- **Framework**: Next.js (App Router), React 19, TypeScript (strict mode)
- **Styling**: Tailwind CSS with semantic light/dark design tokens
- **AI**: Google Gemini API (`@google/genai`, server-side only, structured output)
- **Validation & Security**: Zod, magic-byte file verification, sliding-window rate limiter, strict CSP/HSTS headers
- **Testing & CI**: Vitest, React Testing Library, ESLint (strict), Prettier, GitHub Actions

## Ready-to-Post LinkedIn Post

> Digital scams don't just target technical weaknesses—they target panic, urgency, and trust.
>
> Excited to share **AI Scam Shield**: Detect, Explain & Prevent Digital Scams — built for #PromptWars with #Hack2Skill!
>
> What it does:
>
> - Inspects suspicious SMS, WhatsApp messages, emails, URLs, and screenshots in seconds
> - Combines a deterministic offline rules engine (detecting typosquatting, Punycode/homograph links, OTP theft, and UPI collect traps without ever visiting malicious URLs) with Google Gemini structured reasoning
> - Explains _why_ content looks risky by highlighting exact evidence in plain language (English, Tamil, and Hindi)
> - Gives clear recovery steps and India cyber-fraud reporting links (Helpline 1930, cybercrime.gov.in, sancharsaathi.gov.in)
> - Privacy-first by design: zero database, zero accounts, zero user-content logging
>
> Live App: https://ai-scam-shield-hazel.vercel.app
> GitHub Repo: https://github.com/alansahai/promptwarsxsphoorthy-aispamshield
>
> #PromptWars #Hack2Skill #AI #CyberSecurity #DigitalSafety #NextJS #GeminiAPI
