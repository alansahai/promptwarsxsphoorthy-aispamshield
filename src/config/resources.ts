/**
 * India-relevant cyber fraud reporting resources and structured safety guidance.
 * Centralized here so components never hardcode helplines or URLs.
 */

import type { ScamType } from "@/lib/schemas/analysis";

export interface ReportingResource {
  id: string;
  name: string;
  actionLabel: string;
  contact: string;
  url?: string;
  description: string;
  priority: "immediate" | "official_portal" | "telecom";
}

export const INDIA_REPORTING_RESOURCES: readonly ReportingResource[] = [
  {
    id: "bank-immediate",
    name: "Your Bank / Payment App",
    actionLabel: "Report to your bank immediately",
    contact: "Official toll-free helpline on the back of your debit/credit card or bank app",
    description:
      "Ask to freeze your account, block compromised cards/UPI IDs, and raise a transaction dispute immediately.",
    priority: "immediate",
  },
  {
    id: "helpline-1930",
    name: "National Cyber Crime Helpline",
    actionLabel: "Call 1930 immediately",
    contact: "1930 (24x7 toll-free across India)",
    description:
      "Call 1930 as soon as possible after financial fraud—early reporting helps freeze stolen money before it leaves the banking system.",
    priority: "immediate",
  },
  {
    id: "cybercrime-portal",
    name: "National Cyber Crime Reporting Portal",
    actionLabel: "File a complaint at cybercrime.gov.in",
    contact: "https://cybercrime.gov.in",
    url: "https://cybercrime.gov.in",
    description:
      "Official Government of India portal to report online financial fraud, phishing, fake apps, and social-media scams.",
    priority: "official_portal",
  },
  {
    id: "sanchar-saathi",
    name: "Sanchar Saathi (Chakshu)",
    actionLabel: "Report fraud calls/SMS at sancharsaathi.gov.in",
    contact: "https://sancharsaathi.gov.in",
    url: "https://sancharsaathi.gov.in",
    description:
      "Department of Telecommunications portal to report suspected scam calls, SMS, WhatsApp fraud, and block lost/stolen phones.",
    priority: "telecom",
  },
];

export interface GuidanceTemplates {
  whatToDoNowSafe: readonly string[];
  whatToDoNowRisky: readonly string[];
  whatNotToDo: readonly string[];
  ifAlreadyActed: readonly string[];
}

export const DEFAULT_GUIDANCE: GuidanceTemplates = {
  whatToDoNowSafe: [
    "Even when a message looks normal, double-check unexpected payment or login requests inside the official app.",
    "Verify the sender's address or domain directly before entering passwords or personal details.",
    "Keep two-factor authentication (2FA) enabled on your email, banking, and messaging accounts.",
  ],
  whatToDoNowRisky: [
    "Stop replying to the sender and do not click any links or download attachments from this message.",
    "Verify the claim independently by opening your bank's official app or calling the official number on the back of your card.",
    "Take a screenshot for evidence, then block and report the sender on WhatsApp, SMS, or email.",
    "Report suspicious calls, SMS, or links on Sanchar Saathi (sancharsaathi.gov.in) to help protect others.",
  ],
  whatNotToDo: [
    "Do NOT share any OTP, ATM PIN, UPI PIN, CVV, or net-banking password—real banks and government agencies never ask for them.",
    "Do NOT click shortened or lookalike links, or install screen-sharing/remote-access apps (like AnyDesk or TeamViewer).",
    "Do NOT scan a QR code or enter your UPI PIN to 'receive' money—UPI PIN is only required to send money.",
    "Do NOT transfer 'registration', 'processing', or 'customs' fees to claim a prize, job, or parcel.",
  ],
  ifAlreadyActed: [
    "Report to your bank immediately using the official number on your card/app to freeze your account, block cards, and disable UPI.",
    "Call the National Cyber Crime Helpline at 1930 right away—reporting within the first golden hours improves the chance of holding funds.",
    "File an official complaint with screenshots and transaction IDs at cybercrime.gov.in and keep the acknowledgement number.",
    "If you installed any unknown app or shared an OTP/password, uninstall the app, change passwords from a clean device, and run a security scan.",
  ],
};

export const SCAM_SPECIFIC_FIRST_STEP: Partial<Record<ScamType, string>> = {
  upi_payment_fraud:
    "Decline or ignore any pending UPI Collect request inside your payment app—do not tap 'Pay' or enter your PIN.",
  kyc_bank_impersonation:
    "Check your KYC status only inside your bank's official mobile app or by visiting your nearest branch.",
  fake_job_offer:
    "Never pay registration, kit, or training fees for a job; verify openings directly on the company's official careers page.",
  delivery_parcel:
    "Track shipments only on the official courier website by typing the address yourself, not through SMS links.",
  tech_support:
    "Hang up immediately—no genuine police or tech support officer demands money or remote-access apps on a call.",
};
