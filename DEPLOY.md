# Deploying AI Scam Shield to Vercel

AI Scam Shield is stateless, requires no database, and deploys cleanly to Vercel in under 5 minutes.

## Prerequisites

1. A [GitHub](https://github.com) account with this repository pushed.
2. A [Vercel](https://vercel.com) account (free Hobby tier works).
3. A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) _(optional for rules-only mode, required for AI explanations and screenshot vision)_.

## Step-by-Step Deployment

1. **Push your repository to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit: AI Scam Shield"
   git branch -M main
   git remote add origin https://github.com/<your-username>/ai-scam-shield.git
   git push -u origin main
   ```

2. **Import into Vercel**
   - Go to [vercel.com/new](https://vercel.com/new) and click **Import** next to your `ai-scam-shield` GitHub repository.
   - Leave **Framework Preset** as `Next.js` and **Root Directory** as `./`.

3. **Configure Environment Variables**
   - Expand **Environment Variables** and add:
     - **Name:** `GEMINI_API_KEY`
     - **Value:** `<your Google AI Studio API key>`
   - _(Optional)_ Add `GEMINI_MODEL` (default `gemini-3.8-flash`) and `GEMINI_FALLBACK_MODEL` (default `gemini-2.5-flash`).

4. **Deploy**
   - Click **Deploy**. Vercel runs `npm run build` and publishes your app to `https://<your-project>.vercel.app`.

5. **Verify Live Deployment**
   - Visit `https://<your-project>.vercel.app/api/health` and confirm `{ "status": "ok", "aiConfigured": true }`.
   - Open the app, click **"Bank KYC Blocked"** under **Try a sample**, and click **Analyze** to confirm the badge displays **`AI + rules`**.
