/**
 * Reference datasets for brand lookalike detection, URL shorteners, and high-risk TLDs.
 * Used purely for offline string analysis (never triggers outbound requests).
 */

export interface ProtectedBrand {
  /** Human-readable brand name */
  name: string;
  /** Keywords that indicate a message claims to be from this brand */
  aliases: readonly string[];
  /** Official root domains belonging to this brand */
  officialDomains: readonly string[];
}

export const PROTECTED_BRANDS: readonly ProtectedBrand[] = [
  {
    name: "State Bank of India (SBI)",
    aliases: ["sbi", "state bank", "onlinesbi", "yono"],
    officialDomains: ["sbi.co.in", "onlinesbi.sbi", "sbi.co", "sbicard.com"],
  },
  {
    name: "HDFC Bank",
    aliases: ["hdfc", "hdfcbank"],
    officialDomains: ["hdfcbank.com", "hdfc.com"],
  },
  {
    name: "ICICI Bank",
    aliases: ["icici", "icicibank"],
    officialDomains: ["icicibank.com", "icicilombard.com"],
  },
  {
    name: "Axis Bank",
    aliases: ["axis bank", "axisbank"],
    officialDomains: ["axisbank.com"],
  },
  {
    name: "Kotak Mahindra Bank",
    aliases: ["kotak", "kotakbank"],
    officialDomains: ["kotak.com", "kotakbank.com"],
  },
  {
    name: "Punjab National Bank (PNB)",
    aliases: ["pnb", "punjab national bank"],
    officialDomains: ["pnbindia.in", "netpnb.com"],
  },
  {
    name: "Bank of Baroda",
    aliases: ["bank of baroda", "bobworld"],
    officialDomains: ["bankofbaroda.in"],
  },
  {
    name: "Reserve Bank of India (RBI)",
    aliases: ["rbi", "reserve bank"],
    officialDomains: ["rbi.org.in"],
  },
  {
    name: "NPCI / BHIM",
    aliases: ["npci", "bhim", "upi"],
    officialDomains: ["npci.org.in", "bhimupi.org.in"],
  },
  {
    name: "Paytm",
    aliases: ["paytm"],
    officialDomains: ["paytm.com", "paytmbank.com"],
  },
  {
    name: "PhonePe",
    aliases: ["phonepe", "phone pe"],
    officialDomains: ["phonepe.com"],
  },
  {
    name: "Google Pay / Google",
    aliases: ["google pay", "gpay", "google"],
    officialDomains: ["google.com", "pay.google.com", "google.co.in", "gpay.app"],
  },
  {
    name: "Amazon",
    aliases: ["amazon", "amazon.in", "prime"],
    officialDomains: ["amazon.in", "amazon.com", "amzn.to"],
  },
  {
    name: "Flipkart",
    aliases: ["flipkart"],
    officialDomains: ["flipkart.com"],
  },
  {
    name: "India Post",
    aliases: ["india post", "indiapost", "speed post"],
    officialDomains: ["indiapost.gov.in"],
  },
  {
    name: "Blue Dart",
    aliases: ["bluedart", "blue dart"],
    officialDomains: ["bluedart.com"],
  },
  {
    name: "Delhivery",
    aliases: ["delhivery"],
    officialDomains: ["delhivery.com"],
  },
  {
    name: "DHL",
    aliases: ["dhl"],
    officialDomains: ["dhl.com"],
  },
  {
    name: "FedEx",
    aliases: ["fedex"],
    officialDomains: ["fedex.com"],
  },
  {
    name: "Airtel",
    aliases: ["airtel"],
    officialDomains: ["airtel.in"],
  },
  {
    name: "Jio",
    aliases: ["jio", "reliance jio"],
    officialDomains: ["jio.com"],
  },
  {
    name: "UIDAI (Aadhaar)",
    aliases: ["uidai", "aadhaar", "aadhar"],
    officialDomains: ["uidai.gov.in", "myaadhaar.uidai.gov.in"],
  },
  {
    name: "Income Tax India",
    aliases: ["income tax", "incometax", "e-filing"],
    officialDomains: ["incometax.gov.in", "incometaxindia.gov.in"],
  },
  {
    name: "EPFO",
    aliases: ["epfo", "epf", "provident fund"],
    officialDomains: ["epfindia.gov.in"],
  },
  {
    name: "IRCTC",
    aliases: ["irctc"],
    officialDomains: ["irctc.co.in"],
  },
  {
    name: "PayPal",
    aliases: ["paypal"],
    officialDomains: ["paypal.com"],
  },
  {
    name: "Microsoft",
    aliases: ["microsoft", "outlook", "office 365"],
    officialDomains: ["microsoft.com", "live.com", "outlook.com"],
  },
  {
    name: "Apple",
    aliases: ["apple", "icloud"],
    officialDomains: ["apple.com", "icloud.com"],
  },
  {
    name: "WhatsApp",
    aliases: ["whatsapp"],
    officialDomains: ["whatsapp.com", "wa.me"],
  },
  {
    name: "Netflix",
    aliases: ["netflix"],
    officialDomains: ["netflix.com"],
  },
];

export const URL_SHORTENER_DOMAINS: readonly string[] = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "s.id",
  "rebrand.ly",
  "clk.im",
  "v.gd",
  "short.io",
  "bl.ink",
  "t.ly",
];

export const SUSPICIOUS_TLDS: readonly string[] = [
  ".tk",
  ".ml",
  ".ga",
  ".cf",
  ".gq",
  ".xyz",
  ".top",
  ".click",
  ".loan",
  ".win",
  ".vip",
  ".icu",
  ".buzz",
  ".work",
  ".cam",
  ".rest",
  ".cfd",
  ".sbs",
  ".cyou",
  ".monster",
  ".quest",
];

export const SUSPICIOUS_URL_KEYWORDS: readonly string[] = [
  "kyc",
  "verify",
  "verification",
  "update-pan",
  "pan-update",
  "account-block",
  "suspend",
  "reactivate",
  "claim",
  "prize",
  "lottery",
  "reward",
  "refund",
  "signin",
  "login",
  "secure-bank",
  "upi-collect",
  "cashback",
];
