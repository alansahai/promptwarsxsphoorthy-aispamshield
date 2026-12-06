/**
 * Fictional, realistic test samples for instant evaluation ("Try a sample").
 * Includes 5 scam scenarios and 1 legitimate transactional message.
 */

export interface SampleCase {
  id: string;
  label: string;
  shortDescription: string;
  mode: "text" | "url";
  categoryHint: "scam" | "legitimate";
  content: string;
}

export const SAMPLE_CASES: readonly SampleCase[] = [
  {
    id: "kyc-sbi-scam",
    label: "Bank KYC Blocked",
    shortDescription: "Fake SBI PAN/KYC suspension threat with lookalike link",
    mode: "text",
    categoryHint: "scam",
    content:
      "URGENT: Dear SBI Customer, your YONO account will be BLOCKED today due to pending PAN KYC update. Verify immediately at http://sbi-kyc-update.xyz/login or share the 6-digit OTP sent to your mobile.",
  },
  {
    id: "upi-refund-scam",
    label: "Fake UPI Cashback",
    shortDescription: "Asks victim to approve UPI PIN to 'receive' prize money",
    mode: "text",
    categoryHint: "scam",
    content:
      "Congratulations! You won a Rs 4,999 PhonePe cashback reward. Click 'Pay' and enter your UPI PIN on collect request from cashfree-reward@okaxis within 10 minutes to receive money in your bank account.",
  },
  {
    id: "delivery-customs-scam",
    label: "Parcel Hold Fee",
    shortDescription: "Fake India Post / customs fee via shortened URL",
    mode: "text",
    categoryHint: "scam",
    content:
      "India Post: Your parcel IN8849201 is held at warehouse due to incomplete address and Rs 45 customs fee. Pay now at https://bit.ly/indiapost-parcel-repay within 12 hours or item will be returned.",
  },
  {
    id: "fake-job-scam",
    label: "Part-Time Task Job",
    shortDescription: "High daily pay for simple Telegram/WhatsApp tasks + deposit",
    mode: "text",
    categoryHint: "scam",
    content:
      "HR Team: Earn Rs 5,000-8,000 daily working from home! Just like YouTube videos and complete prepaid merchant tasks. Pay refundable Rs 1,000 registration deposit via Telegram @hr_task_desk to start today.",
  },
  {
    id: "typosquat-url",
    label: "Lookalike Bank URL",
    shortDescription: "Typosquatted HDFC login URL with suspicious path",
    mode: "url",
    categoryHint: "scam",
    content: "http://hdfc-secure-verify.hdfcbank-login.top/kyc/auth?user=verify%20account",
  },
  {
    id: "legitimate-otp",
    label: "Legitimate Bank Alert",
    shortDescription: "Genuine-style bank OTP warning (must not over-flag)",
    mode: "text",
    categoryHint: "legitimate",
    content:
      "Your OTP for HDFC Bank NetBanking login is 482910. Valid for 5 minutes. Do NOT share this OTP with anyone, including bank staff. If you did not initiate this request, call the official number on the back of your card.",
  },
];
