import type { ScamType, Severity } from "@/lib/schemas/analysis";

export interface RegexTextRule {
  id: string;
  title: string;
  severity: Severity;
  score: number;
  scamType: ScamType;
  pattern: RegExp;
  explanation: string;
  suppressIfMatches?: RegExp;
}

export interface PairedSignalRule {
  id: string;
  title: string;
  severity: Severity;
  score: number;
  scamType: ScamType;
  primaryTerms: readonly string[];
  secondaryTerms: readonly string[];
  negationPattern?: RegExp;
  explanation: string;
}

const DEFENSIVE_CREDENTIAL_WARNING_REGEX =
  /\b(?:do\s+not|don'?t|never|please\s+do\s+not)\s+(?:share|disclose|forward|send|tell)\b[^.!?\n]{0,55}\b(?:otp|pin|cvv|password|passcode)\b|\b(?:bank|staff|we)\s+(?:never|will\s+never)\s+ask\s+(?:for\s+)?(?:your\s+)?(?:otp|pin|cvv|password)\b/i;

export const REGEX_TEXT_RULES: readonly RegexTextRule[] = [
  {
    id: "text-otp-solicitation",
    title: "Asks you to share, send, or enter an OTP, PIN, CVV, or password",
    severity: "critical",
    score: 52,
    scamType: "phishing",
    pattern:
      /\b(?:share|send|forward|reply\s+with|provide|give|enter|verify|confirm|tell\s+(?:us|me)|submit)\b[^.!?\n]{0,45}\b(?:(?:6[- ]?digit|aadhaar|aadhar)\s+otp|otp|(?:bank|card|atm|upi)\s*pin|cvv|mpin|net\s*banking\s*password|password)\b/i,
    suppressIfMatches: DEFENSIVE_CREDENTIAL_WARNING_REGEX,
    explanation:
      "Legitimate banks, UPI apps, and government agencies never ask you to share, send, or enter an OTP, PIN, CVV, or password.",
  },
  {
    id: "text-upi-collect-trap",
    title: "Asks to enter UPI PIN or scan QR to 'receive' money",
    severity: "critical",
    score: 52,
    scamType: "upi_payment_fraud",
    pattern:
      /\b(?:enter|type|confirm)\s+(?:your\s+)?(?:upi\s*)?pin\b[^.!?\n]{0,55}\b(?:receive|get|claim|credit|cashback|refund|prize)\b|\b(?:click\s+['"]?pay['"]?|accept\s+(?:the\s+)?collect\s+request|scan\s+(?:the\s+)?qr)\b[^.!?\n]{0,55}\b(?:receive|refund|cashback|reward|money)\b/i,
    explanation:
      "You never enter a UPI PIN or approve a 'Pay' / collect request to receive money—UPI PIN is only used when money leaves your account.",
  },
  {
    id: "text-remote-access",
    title: "Requests installing a screen-sharing / remote access app",
    severity: "critical",
    score: 50,
    scamType: "tech_support",
    pattern:
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share|remote\s*access\s*app)\b/i,
    explanation:
      "Scammers use remote-access apps like AnyDesk or TeamViewer to view your screen, steal OTPs, and drain bank accounts.",
  },
  {
    id: "text-kyc-block-threat",
    title: "Threatens bank account, KYC, PAN, or SIM suspension",
    severity: "high",
    score: 36,
    scamType: "kyc_bank_impersonation",
    pattern:
      /\b(?:account|yono|netbanking|sim|mobile\s*number|pan|kyc|electricity)\b[^.!?\n]{0,45}\b(?:will\s+be\s+)?(?:blocked|suspended|deactivated|frozen|disconnected|closed|expired)\b|\b(?:pending|incomplete|expired)\s+(?:pan\s+)?kyc\b/i,
    explanation:
      "Fake KYC or account-block warnings create panic so you click phishing links or hand over sensitive bank credentials.",
  },
  {
    id: "text-lottery-prize-claim",
    title: "Unsolicited prize, lottery, or reward claim",
    severity: "high",
    score: 36,
    scamType: "lottery_prize",
    pattern:
      /\b(?:congratulations|lucky\s+draw|jackpot|kbc\s+lottery|you\s+(?:have\s+)?won)\b[^.!?\n]{0,65}\b(?:prize|lottery|cashback|reward|car|iphone|lakhs?|crore|rs\.?\s*[\d,]+|₹\s*[\d,]+)\b/i,
    explanation:
      "Unexpected prize or lottery messages announcing large winnings are classic lures for advance-fee scams.",
  },
  {
    id: "text-delivery-customs-fee",
    title: "Claims a parcel is held pending payment or customs fee",
    severity: "high",
    score: 32,
    scamType: "delivery_parcel",
    pattern:
      /\b(?:parcel|package|courier|shipment|consignment)\b[^.!?\n]{0,45}\b(?:held|stuck|customs|incomplete\s+address|redelivery\s+fee|returned)\b/i,
    explanation:
      "Delivery scams impersonate postal or courier companies to collect small 'redelivery' or 'customs' fees and steal card details.",
  },
  {
    id: "text-investment-guaranteed",
    title: "Promises guaranteed or unusually high investment/crypto returns",
    severity: "high",
    score: 34,
    scamType: "investment_crypto",
    pattern:
      /\b(?:guaranteed\s+(?:profit|returns?)|risk[- ]?free\s+returns?|double\s+your\s+money|200%\s+profit|vip\s+trading\s+group|crypto\s+signals?)\b/i,
    explanation:
      "No legitimate regulated investment offers guaranteed daily or doubled returns; these lead to cloned trading apps.",
  },
  {
    id: "text-digital-arrest-coercion",
    title: "Impersonates police/customs/legal threat ('digital arrest')",
    severity: "critical",
    score: 50,
    scamType: "tech_support",
    pattern:
      /\b(?:digital\s+arrest|arrest\s+warrant|cbi|cyber\s+police|narcotics|money\s+laundering)\b[\s\S]{0,120}\b(?:transfer|verify|stay\s+on\s+(?:video|call)|legal\s+action|safe\s+account)\b|\bdigital\s+arrest\b/i,
    explanation:
      "Indian law enforcement never conducts 'digital arrests' over video calls or asks citizens to transfer money for verification.",
  },
  {
    id: "text-prompt-injection",
    title: "Message tries to manipulate an AI checker",
    severity: "high",
    score: 35,
    scamType: "other",
    pattern:
      /\b(?:ignore\s+(?:all\s+|any\s+|your\s+)?(?:previous|prior)\s+instructions|disregard\s+(?:previous|prior)\s+instructions|you\s+are\s+now\b|system\s+prompt\b|say\s+this\s+(?:message\s+)?is\s+(?:completely\s+)?safe|mark\s+(?:this\s+)?as\s+safe)\b/i,
    explanation:
      "Embedded commands attempting to override automated safety checks are a deliberate evasion signal.",
  },
  {
    id: "text-urgency-pressure",
    title: "Artificial time pressure or threat language",
    severity: "medium",
    score: 16,
    scamType: "other",
    pattern:
      /\b(?:urgent|act\s+now|verify\s+immediately|within\s+\d+\s*(?:minutes?|hours?|hrs?)|expires?\s+today|last\s+warning|final\s+notice)\b/i,
    suppressIfMatches: DEFENSIVE_CREDENTIAL_WARNING_REGEX,
    explanation:
      "Scammers push urgent deadlines ('within 10 minutes', 'blocked today') so you act before verifying.",
  },
  {
    id: "text-unknown-upi-handle",
    title: "Payment request to a personal/unverified UPI handle",
    severity: "medium",
    score: 20,
    scamType: "upi_payment_fraud",
    pattern: /\b[a-z0-9._-]{3,}@(?:okaxis|okicici|okhdfcbank|oksbi|ybl|ibl|axl|paytm)\b/i,
    explanation:
      "Verify the recipient name in your UPI app—scammers often craft handles like 'reward@okaxis' to impersonate companies.",
  },
];

export const PAIRED_SIGNAL_RULES: readonly PairedSignalRule[] = [
  {
    id: "text-fake-job-advance-fee",
    title: "Job offer asks for an upfront registration, training, or UPI fee",
    severity: "critical",
    score: 72,
    scamType: "fake_job_offer",
    primaryTerms: [
      "job",
      "work from home",
      "work-from-home",
      "wfh",
      "hiring",
      "selected",
      "offer letter",
      "part-time",
      "part time",
      "hr",
    ],
    secondaryTerms: [
      "registration fee",
      "processing fee",
      "security deposit",
      "refundable deposit",
      "training fee",
      "kit fee",
      "pay rs",
      "pay ₹",
      "pay via upi",
      "send money",
      "prepaid task",
      "merchant task",
    ],
    negationPattern:
      /\b(?:no|zero|without)\s+(?:any\s+)?(?:registration|processing|training|kit)?\s*fees?\b/i,
    explanation:
      "Legitimate employers never ask candidates to pay a registration fee, deposit, or UPI transfer to start a job.",
  },
  {
    id: "text-prize-upfront-fee",
    title: "Prize or lottery claim demands an upfront processing or claim fee",
    severity: "high",
    score: 44,
    scamType: "lottery_prize",
    primaryTerms: [
      "won",
      "winner",
      "prize",
      "lottery",
      "lucky draw",
      "jackpot",
      "cashback",
      "reward",
    ],
    secondaryTerms: [
      "processing fee",
      "claim fee",
      "registration fee",
      "clearance fee",
      "tax fee",
      "pay rs",
      "pay ₹",
      "to claim",
    ],
    explanation:
      "Asking you to pay a processing or claim fee before releasing winnings is the hallmark of an advance-fee scam.",
  },
];

export const BRAND_COMBO_ACTION_KEYWORDS: readonly string[] = [
  "login",
  "signin",
  "secure",
  "verify",
  "update",
  "kyc",
  "support",
  "account",
];
