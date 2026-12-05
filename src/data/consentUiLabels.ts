import type { ConsentLanguage } from "@/lib/types";

export const CONSENT_LANGUAGES: {
  code: ConsentLanguage;
  nativeLabel: string;
  englishName: string;
}[] = [
  { code: "en", nativeLabel: "EN", englishName: "English" },
  { code: "hi", nativeLabel: "हिन्दी", englishName: "Hindi" },
  { code: "gu", nativeLabel: "ગુજરાતી", englishName: "Gujarati" },
  { code: "pa", nativeLabel: "ਪੰਜਾਬੀ", englishName: "Punjabi" },
  { code: "ta", nativeLabel: "தமிழ்", englishName: "Tamil" },
  { code: "ml", nativeLabel: "മലയാളം", englishName: "Malayalam" },
  { code: "kn", nativeLabel: "ಕನ್ನಡ", englishName: "Kannada" },
  { code: "mr", nativeLabel: "मराठी", englishName: "Marathi" },
  { code: "bn", nativeLabel: "বাংলা", englishName: "Bengali" },
];

export interface ConsentUiLabels {
  patientName: string;
  ageSex: string;
  crNumber: string;
  side: string;
  diagnosis: string;
  surgeonsName: string;
  witnessName: string;
  signature: string;
  date: string;
  patientGuardian: string;
  witness: string;
  operatingSurgeon: string;
  consentForm: string;
  pendingTranslationNotice: string;
}

export const CONSENT_UI_LABELS: Record<ConsentLanguage, ConsentUiLabels> = {
  en: {
    patientName: "Patient Name",
    ageSex: "Age / Sex",
    crNumber: "CR Number",
    side: "Side",
    diagnosis: "Diagnosis",
    surgeonsName: "Surgeon's Name",
    witnessName: "Witness Name",
    signature: "Signature",
    date: "Date",
    patientGuardian: "Patient / Guardian",
    witness: "Witness",
    operatingSurgeon: "Operating Surgeon",
    consentForm: "Consent Form",
    pendingTranslationNotice: "",
  },
  hi: {
    patientName: "रोगी का नाम",
    ageSex: "आयु / लिंग",
    crNumber: "सीआर नंबर",
    side: "पक्ष (Side)",
    diagnosis: "निदान (Diagnosis)",
    surgeonsName: "सर्जन का नाम",
    witnessName: "गवाह का नाम",
    signature: "हस्ताक्षर",
    date: "तारीख",
    patientGuardian: "रोगी / अभिभावक",
    witness: "गवाह",
    operatingSurgeon: "ऑपरेटिंग सर्जन",
    consentForm: "सहमति पत्र",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  gu: {
    patientName: "દર્દીનું નામ",
    ageSex: "ઉંમર / જાતિ",
    crNumber: "સીઆર નંબર",
    side: "બાજુ (Side)",
    diagnosis: "નિદાન (Diagnosis)",
    surgeonsName: "સર્જનનું નામ",
    witnessName: "સાક્ષીનું નામ",
    signature: "સહી",
    date: "તારીખ",
    patientGuardian: "દર્દી / વાલી",
    witness: "સાક્ષી",
    operatingSurgeon: "ઓપરેટિંગ સર્જન",
    consentForm: "સંમતિ પત્ર",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  pa: {
    patientName: "ਮਰੀਜ਼ ਦਾ ਨਾਮ",
    ageSex: "ਉਮਰ / ਲਿੰਗ",
    crNumber: "ਸੀਆਰ ਨੰਬਰ",
    side: "ਪਾਸਾ (Side)",
    diagnosis: "ਨਿਦਾਨ (Diagnosis)",
    surgeonsName: "ਸਰਜਨ ਦਾ ਨਾਮ",
    witnessName: "ਗਵਾਹ ਦਾ ਨਾਮ",
    signature: "ਦਸਤਖਤ",
    date: "ਮਿਤੀ",
    patientGuardian: "ਮਰੀਜ਼ / ਸਰਪ੍ਰਸਤ",
    witness: "ਗਵਾਹ",
    operatingSurgeon: "ਓਪਰੇਟਿੰਗ ਸਰਜਨ",
    consentForm: "ਸਹਿਮਤੀ ਫਾਰਮ",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  ta: {
    patientName: "நோயாளியின் பெயர்",
    ageSex: "வயது / பாலினம்",
    crNumber: "CR எண்",
    side: "பக்கம் (Side)",
    diagnosis: "நோய் கண்டறிதல்",
    surgeonsName: "அறுவை சிகிச்சை நிபுணர் பெயர்",
    witnessName: "சாட்சியின் பெயர்",
    signature: "கையொப்பம்",
    date: "தேதி",
    patientGuardian: "நோயாளி / பாதுகாவலர்",
    witness: "சாட்சி",
    operatingSurgeon: "அறுவை சிகிச்சை நிபுணர்",
    consentForm: "சம்மதப் படிவம்",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  ml: {
    patientName: "രോഗിയുടെ പേര്",
    ageSex: "വയസ്സ് / ലിംഗം",
    crNumber: "CR നമ്പർ",
    side: "വശം (Side)",
    diagnosis: "രോഗനിർണയം",
    surgeonsName: "സർജന്റെ പേര്",
    witnessName: "സാക്ഷിയുടെ പേര്",
    signature: "ഒപ്പ്",
    date: "തീയതി",
    patientGuardian: "രോഗി / രക്ഷിതാവ്",
    witness: "സാക്ഷി",
    operatingSurgeon: "ഓപ്പറേറ്റിംഗ് സർജൻ",
    consentForm: "സമ്മതപത്രം",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  kn: {
    patientName: "ರೋಗಿಯ ಹೆಸರು",
    ageSex: "ವಯಸ್ಸು / ಲಿಂಗ",
    crNumber: "CR ಸಂಖ್ಯೆ",
    side: "ಬದಿ (Side)",
    diagnosis: "ರೋಗನಿರ್ಣಯ",
    surgeonsName: "ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರ ಹೆಸರು",
    witnessName: "ಸಾಕ್ಷಿಯ ಹೆಸರು",
    signature: "ಸಹಿ",
    date: "ದಿನಾಂಕ",
    patientGuardian: "ರೋಗಿ / ಪೋಷಕರು",
    witness: "ಸಾಕ್ಷಿ",
    operatingSurgeon: "ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರು",
    consentForm: "ಸಮ್ಮತಿ ಪತ್ರ",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  mr: {
    patientName: "रुग्णाचे नाव",
    ageSex: "वय / लिंग",
    crNumber: "सीआर क्रमांक",
    side: "बाजू (Side)",
    diagnosis: "निदान (Diagnosis)",
    surgeonsName: "शल्यचिकित्सकांचे नाव",
    witnessName: "साक्षीदाराचे नाव",
    signature: "सही",
    date: "दिनांक",
    patientGuardian: "रुग्ण / पालक",
    witness: "साक्षीदार",
    operatingSurgeon: "ऑपरेटिंग सर्जन",
    consentForm: "संमतीपत्र",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
  bn: {
    patientName: "রোগীর নাম",
    ageSex: "বয়স / লিঙ্গ",
    crNumber: "সিআর নম্বর",
    side: "দিক (Side)",
    diagnosis: "রোগ নির্ণয়",
    surgeonsName: "সার্জনের নাম",
    witnessName: "সাক্ষীর নাম",
    signature: "স্বাক্ষর",
    date: "তারিখ",
    patientGuardian: "রোগী / অভিভাবক",
    witness: "সাক্ষী",
    operatingSurgeon: "অপারেটিং সার্জন",
    consentForm: "সম্মতিপত্র",
    pendingTranslationNotice: "Translation pending — run translation script",
  },
};

export function getFontClassForLanguage(lang: ConsentLanguage): string {
  return `font-lang-${lang}`;
}
