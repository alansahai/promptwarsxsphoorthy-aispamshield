import { HONEST_DISCLAIMER } from "@/config/constants";
import { DEFAULT_GUIDANCE } from "@/config/resources";
import type { OutputLanguage, Verdict } from "@/lib/schemas/analysis";

export interface LocalizedFallbackStrings {
  summaries: Record<Verdict, string> & { imageNoContext: string };
  whatToDoNowSafe: readonly string[];
  whatToDoNowRisky: readonly string[];
  whatNotToDo: readonly string[];
  ifAlreadyActed: readonly string[];
  disclaimer: string;
}

const ENGLISH_FALLBACK: LocalizedFallbackStrings = {
  summaries: {
    Safe: "No strong scam indicators were detected by automated checks. Still, always verify unexpected requests through official channels.",
    Suspicious:
      "Warning signals detected that look unusual. Verify independently before taking any action.",
    "Likely Scam":
      "Clear scam indicators commonly used in digital fraud were detected. Treat this content as untrusted.",
    Dangerous:
      "High-risk scam indicators detected. Do not click links, share codes, or send money.",
    imageNoContext:
      "Screenshot visual inspection requires AI vision, which is currently unavailable. Review the safety checklist below and verify any sender or link independently.",
  },
  whatToDoNowSafe: DEFAULT_GUIDANCE.whatToDoNowSafe,
  whatToDoNowRisky: DEFAULT_GUIDANCE.whatToDoNowRisky,
  whatNotToDo: DEFAULT_GUIDANCE.whatNotToDo,
  ifAlreadyActed: DEFAULT_GUIDANCE.ifAlreadyActed,
  disclaimer: HONEST_DISCLAIMER,
};

const TAMIL_FALLBACK: Partial<LocalizedFallbackStrings> = {
  summaries: {
    Safe: "தானியங்கி சோதனையில் வலுவான மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை. இருப்பினும், எதிர்பாராத கோரிக்கைகளை அதிகாரப்பூர்வ செயலி வழியாக உறுதிப்படுத்தவும்.",
    Suspicious:
      "சந்தேகத்திற்கிடமான அறிகுறிகள் கண்டறியப்பட்டுள்ளன. எந்த நடவடிக்கையும் எடுக்கும் முன் அதிகாரப்பூர்வமாக சரிபார்க்கவும்.",
    "Likely Scam":
      "டிஜிட்டல் மோசடியில் பயன்படுத்தப்படும் தெளிவான அறிகுறிகள் கண்டறியப்பட்டுள்ளன. இந்தச் செய்தியை நம்ப வேண்டாம்.",
    Dangerous:
      "அதிக ஆபத்துள்ள மோசடி அறிகுறிகள் கண்டறியப்பட்டுள்ளன. இணைப்புகளைத் தட்ட வேண்டாம், OTP/PIN பகிர வேண்டாம், பணம் அனுப்ப வேண்டாம்.",
    imageNoContext:
      "திரைப்படப் படத்தை (Screenshot) ஆய்வு செய்ய AI பார்வை தேவை, அது தற்போது கிடைக்கவில்லை. கீழுள்ள பாதுகாப்பு வழிகாட்டியைப் பின்பற்றவும்.",
  },
  whatToDoNowSafe: [
    "செய்தி சாதாரணமாகத் தோன்றினாலும், எதிர்பாராத பணம் அல்லது உள்நுழைவு கோரிக்கைகளை அதிகாரப்பூர்வ செயலியில் சரிபார்க்கவும்.",
    "கடவுச்சொல் அல்லது தனிப்பட்ட விவரங்களை உள்ளிடும் முன் அனுப்புநரின் முகவரியை உறுதிப்படுத்தவும்.",
    "உங்கள் வங்கி, மின்னஞ்சல் மற்றும் செய்தி செயலிகளில் இரு-படி சரிபார்ப்பை (2FA) இயக்கவும்.",
  ],
  whatToDoNowRisky: [
    "அனுப்புநருக்குப் பதிலளிப்பதை நிறுத்தி, இணைப்புகளைத் தட்டவோ கோப்புகளைப் பதிவிறக்கவோ வேண்டாம்.",
    "வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது கார்டின் பின்புறம் உள்ள எண்ணில் அழைத்து சுயாதீனமாக சரிபார்க்கவும்.",
    "ஆதாரத்திற்காக screenshot எடுத்து, அனுப்புநரைத் தடுத்து (block) புகாரளிக்கவும்.",
    "சந்தேகத்திற்கிடமான அழைப்புகள்/SMS குறித்து sancharsaathi.gov.in இல் புகாரளிக்கவும்.",
  ],
  whatNotToDo: [
    "OTP, ATM PIN, UPI PIN, CVV அல்லது net-banking கடவுச்சொல்லை ஒருபோதும் பகிர வேண்டாம்.",
    "சுருக்கப் பட்ட (bit.ly) அல்லது போலி இணைப்புகளைத் தட்ட வேண்டாம்; AnyDesk/TeamViewer போன்ற செயலிகளை நிறுவ வேண்டாம்.",
    "பணம் 'பெற' QR குறியீட்டை ஸ்கேன் செய்யவோ UPI PIN உள்ளிடவோ வேண்டாம்—பணம் அனுப்ப மட்டுமே PIN தேவை.",
    "பரிசு, வேலை அல்லது பார்சல் பெற முன்பணம்/கட்டணம் செலுத்த வேண்டாம்.",
  ],
  ifAlreadyActed: [
    "கணக்கை முடக்கவும் கார்டு/UPI-ஐத் தடுக்கவும் உங்கள் வங்கியின் அதிகாரப்பூர்வ எண்ணில் உடனடியாகப் புகாரளிக்கவும்.",
    "தேசிய சைபர் குற்ற உதவி எண் 1930-க்கு உடனே அழைக்கவும்.",
    "ஆதாரங்களுடன் cybercrime.gov.in இணையதளத்தில் புகார் பதிவு செய்யவும்.",
    "தெரியாத செயலியை நிறுவியிருந்தால் உடனே நீக்கி, பாதுகாப்பான சாதனத்திலிருந்து கடவுச்சொற்களை மாற்றவும்.",
  ],
  disclaimer:
    "இந்த முடிவு தானியங்கி பாதுகாப்பு வழிகாட்டுதல் மட்டுமே—முழுமையான உத்தரவாதம் அல்ல. OTP/PIN-ஐ ஒருபோதும் பகிர வேண்டாம்.",
};

const HINDI_FALLBACK: Partial<LocalizedFallbackStrings> = {
  summaries: {
    Safe: "स्वचालित जांच में कोई मजबूत धोखाधड़ी संकेत नहीं मिला। फिर भी, किसी भी अनपेक्षित अनुरोध को आधिकारिक ऐप से सत्यापित करें।",
    Suspicious: "असामान्य चेतावनी संकेत मिले हैं। कोई भी कदम उठाने से पहले आधिकारिक माध्यम से पुष्टि करें।",
    "Likely Scam": "डिजिटल धोखाधड़ी में उपयोग होने वाले स्पष्ट संकेत मिले हैं। इस संदेश पर भरोसा न करें।",
    Dangerous:
      "अत्यधिक जोखिम वाले धोखाधड़ी संकेत मिले हैं। लिंक पर क्लिक न करें, OTP/PIN साझा न करें और पैसे न भेजें।",
    imageNoContext:
      "स्क्रीनशॉट की जांच के लिए AI विज़न आवश्यक है, जो अभी उपलब्ध नहीं है। कृपया नीचे दी गई सुरक्षा जांच सूची देखें।",
  },
  whatToDoNowSafe: [
    "संदेश सामान्य लगने पर भी, किसी भी भुगतान या लॉगिन अनुरोध को आधिकारिक ऐप में जांचें।",
    "पासवर्ड या व्यक्तिगत जानकारी दर्ज करने से पहले भेजने वाले का डोमेन सत्यापित करें।",
    "अपने बैंक, ईमेल और मैसेजिंग खातों पर दो-चरणीय सत्यापन (2FA) चालू रखें।",
  ],
  whatToDoNowRisky: [
    "भेजने वाले को जवाब देना बंद करें और किसी भी लिंक पर क्लिक या फ़ाइल डाउनलोड न करें।",
    "अपने बैंक के आधिकारिक ऐप या कार्ड के पीछे दिए गए नंबर पर कॉल करके स्वतंत्र रूप से पुष्टि करें।",
    "सबूत के लिए स्क्रीनशॉट लें, फिर भेजने वाले को ब्लॉक और रिपोर्ट करें।",
    "संदिग्ध कॉल/SMS की रिपोर्ट sancharsaathi.gov.in पर करें।",
  ],
  whatNotToDo: [
    "कभी भी OTP, ATM PIN, UPI PIN, CVV या नेट-बैंकिंग पासवर्ड साझा न करें।",
    "शॉर्ट या नकली लिंक पर क्लिक न करें और AnyDesk/TeamViewer जैसे रिमोट-एक्सेस ऐप इंस्टॉल न करें।",
    "पैसे 'पाने' के लिए QR कोड स्कैन न करें और न ही UPI PIN डालें—PIN केवल पैसे भेजने के लिए होता है।",
    "इनाम, नौकरी या पार्सल के नाम पर कोई रजिस्ट्रेशन या प्रोसेसिंग शुल्क न दें।",
  ],
  ifAlreadyActed: [
    "खाता फ्रीज़ करने और कार्ड/UPI ब्लॉक करने के लिए तुरंत अपने बैंक के आधिकारिक नंबर पर संपर्क करें।",
    "तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें।",
    "स्क्रीनशॉट और ट्रांजैक्शन आईडी के साथ cybercrime.gov.in पर शिकायत दर्ज करें।",
    "यदि कोई अनजान ऐप इंस्टॉल किया है तो उसे हटाएं और सुरक्षित डिवाइस से पासवर्ड बदलें।",
  ],
  disclaimer: "यह विश्लेषण स्वचालित सुरक्षा मार्गदर्शन है, गारंटी नहीं। कभी भी OTP या PIN साझा न करें।",
};

const LOCALE_MAP: Record<OutputLanguage, Partial<LocalizedFallbackStrings>> = {
  en: ENGLISH_FALLBACK,
  ta: TAMIL_FALLBACK,
  hi: HINDI_FALLBACK,
};

/**
 * Returns localized fallback templates for rules-only responses with per-key fallback to English.
 */
export function getLocalizedFallbackStrings(language: OutputLanguage): LocalizedFallbackStrings {
  const override = LOCALE_MAP[language];
  return {
    summaries: override.summaries ?? ENGLISH_FALLBACK.summaries,
    whatToDoNowSafe: override.whatToDoNowSafe ?? ENGLISH_FALLBACK.whatToDoNowSafe,
    whatToDoNowRisky: override.whatToDoNowRisky ?? ENGLISH_FALLBACK.whatToDoNowRisky,
    whatNotToDo: override.whatNotToDo ?? ENGLISH_FALLBACK.whatNotToDo,
    ifAlreadyActed: override.ifAlreadyActed ?? ENGLISH_FALLBACK.ifAlreadyActed,
    disclaimer: override.disclaimer ?? ENGLISH_FALLBACK.disclaimer,
  };
}
