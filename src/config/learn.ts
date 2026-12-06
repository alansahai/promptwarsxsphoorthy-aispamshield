/**
 * Educational content for the "Learn" section:
 * Top 8 digital scam patterns and 5 golden safety rules.
 */

export interface ScamPatternGuide {
  id: string;
  title: string;
  howItWorks: string;
  tellTaleSign: string;
}

export interface GoldenRule {
  number: number;
  title: string;
  detail: string;
}

export const TOP_SCAM_PATTERNS: readonly ScamPatternGuide[] = [
  {
    id: "kyc-impersonation",
    title: "1. Fake Bank / KYC Suspension",
    howItWorks:
      "Scammers pretend to be SBI, HDFC, ICICI, or telecom providers claiming your account or SIM will be blocked tonight unless you update KYC.",
    tellTaleSign:
      "Urgent 24-hour threats paired with non-official links (.xyz, .top, bit.ly) or requests for OTP/PAN.",
  },
  {
    id: "upi-collect-fraud",
    title: "2. UPI 'Enter PIN to Receive' Trap",
    howItWorks:
      "Fraudsters claim they are sending a refund, OLX payment, or cashback and send a UPI Collect request or QR code.",
    tellTaleSign:
      "Remember: you NEVER enter your UPI PIN or scan a QR code to receive money—PINs only send money out.",
  },
  {
    id: "fake-job-tasks",
    title: "3. Work-From-Home Task & Job Scams",
    howItWorks:
      "Messages promise Rs 3,000–8,000/day for liking videos or rating hotels, then ask for 'prepaid deposits' to unlock bigger payouts.",
    tellTaleSign:
      "Unsolicited WhatsApp/Telegram job offers requiring an upfront registration or task deposit.",
  },
  {
    id: "parcel-customs",
    title: "4. Delivery / Customs Parcel Hold",
    howItWorks:
      "SMS claims your India Post, Blue Dart, or DHL package is stuck and asks for a small fee (Rs 25–100) to steal your card details.",
    tellTaleSign:
      "Shortened URLs or lookalike tracking links asking for debit/credit card numbers for tiny redelivery fees.",
  },
  {
    id: "investment-crypto",
    title: "5. Guaranteed Return Investment Groups",
    howItWorks:
      "Fake stock-tip or crypto groups show fabricated profit screenshots and pressure you to deposit into cloned trading apps.",
    tellTaleSign:
      "Promises of guaranteed, risk-free daily returns and requests to install APKs outside official app stores.",
  },
  {
    id: "tech-support",
    title: "6. Fake Tech Support / Digital Arrest",
    howItWorks:
      "Callers impersonating police, customs, or tech support threaten arrest or account seizure and ask you to install remote-access apps.",
    tellTaleSign:
      "Pressure to stay on video call, install AnyDesk/TeamViewer, or transfer money to a 'safe verification account'.",
  },
  {
    id: "lottery-prize",
    title: "7. Lottery, Cashback & Free Gift Offers",
    howItWorks:
      "Messages announce you won a lucky draw or festival reward you never entered, then ask for tax or processing fees first.",
    tellTaleSign: "Asking you to pay a fee upfront in order to claim prize money.",
  },
  {
    id: "lookalike-phishing",
    title: "8. Lookalike Links & Homograph URLs",
    howItWorks:
      "Websites copy bank or shopping logos using subtle misspellings (like `hdfc-secure.top` or Punycode `xn--` characters).",
    tellTaleSign:
      "Extra words around a brand name, HTTP instead of HTTPS, IP-address links, or strange domain endings.",
  },
];

export const GOLDEN_SAFETY_RULES: readonly GoldenRule[] = [
  {
    number: 1,
    title: "Pause when pressured",
    detail:
      "Scammers manufacture panic ('blocked in 2 hours!'). Real institutions give you time and official channels.",
  },
  {
    number: 2,
    title: "Never share OTP, PIN, CVV, or passwords",
    detail:
      "No bank officer, customer care agent, or government official ever needs your OTP or UPI PIN.",
  },
  {
    number: 3,
    title: "Verify via the official app, not the link",
    detail:
      "Close the message and open your official bank/shopping app directly—or call the number on the back of your card.",
  },
  {
    number: 4,
    title: "UPI PIN = Money Leaving Your Account",
    detail:
      "Never scan a QR code or type your UPI PIN when someone says they are paying or refunding you.",
  },
  {
    number: 5,
    title: "Act fast if something goes wrong",
    detail:
      "Call your bank immediately, dial 1930, and report at cybercrime.gov.in and sancharsaathi.gov.in.",
  },
];
