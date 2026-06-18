import { states } from "./defaultProfile.js";

const stateAliases = {
  "Andaman and Nicobar Islands": ["अंडमान और निकोबार", "अंदमान आणि निकोबार"],
  "Andhra Pradesh": ["आंध्र प्रदेश"],
  "Arunachal Pradesh": ["अरुणाचल प्रदेश"],
  Assam: ["असम", "आसाम"],
  Bihar: ["बिहार"],
  Chandigarh: ["चंडीगढ़", "चंदीगड"],
  Chhattisgarh: ["छत्तीसगढ़", "छत्तीसगड"],
  "Dadra and Nagar Haveli and Daman and Diu": [
    "दादरा और नगर हवेली",
    "दादरा आणि नगर हवेली",
    "दमन और दीव",
    "दमण आणि दीव"
  ],
  Delhi: ["दिल्ली"],
  Goa: ["गोवा"],
  Gujarat: ["गुजरात"],
  Haryana: ["हरियाणा"],
  "Himachal Pradesh": ["हिमाचल प्रदेश"],
  "Jammu and Kashmir": ["जम्मू और कश्मीर", "जम्मू आणि काश्मीर"],
  Jharkhand: ["झारखंड"],
  Karnataka: ["कर्नाटक"],
  Kerala: ["केरल", "केरळ"],
  Ladakh: ["लद्दाख"],
  Lakshadweep: ["लक्षद्वीप"],
  "Madhya Pradesh": ["मध्य प्रदेश"],
  Maharashtra: ["महाराष्ट्र"],
  Manipur: ["मणिपुर"],
  Meghalaya: ["मेघालय"],
  Mizoram: ["मिजोरम"],
  Nagaland: ["नागालैंड", "नागालँड"],
  Odisha: ["ओडिशा"],
  Puducherry: ["पुडुचेरी"],
  Punjab: ["पंजाब"],
  Rajasthan: ["राजस्थान"],
  Sikkim: ["सिक्किम"],
  "Tamil Nadu": ["तमिलनाडु", "तामिळनाडू"],
  Telangana: ["तेलंगाना", "तेलंगणा"],
  Tripura: ["त्रिपुरा"],
  "Uttar Pradesh": ["उत्तर प्रदेश"],
  Uttarakhand: ["उत्तराखंड"],
  "West Bengal": ["पश्चिम बंगाल"]
};

function normalizeIndicDigits(value) {
  const devanagari = "०१२३४५६७८९";
  return value.replace(/[०-९]/g, (digit) => String(devanagari.indexOf(digit)));
}

function detectState(text) {
  const englishState = states.find(
    (state) => state !== "All India" && text.includes(state.toLowerCase())
  );
  if (englishState) return englishState;

  return Object.entries(stateAliases).find(([, aliases]) =>
    aliases.some((alias) => text.includes(alias))
  )?.[0];
}

export function extractLiveProfile(text, base = {}) {
  const normalizedText = normalizeIndicDigits(String(text || "").toLowerCase());
  const hints = {};

  const age = normalizedText.match(
    /\b(\d{1,3})\s*-?\s*(?:(?:year|yr)s?[\s-]*old|वर्षीय|वर्षांची|वर्षांचा|वर्षाचा|वर्षे|साल)/
  );
  if (age) hints.age = Math.min(120, Number(age[1]));

  if (/\b(female|woman|girl|she\b|her\b|lady|women)\b|महिला|स्त्री|मुलगी|बाई/.test(normalizedText)) {
    hints.gender = "Female";
  } else if (/\b(male|man\b|boy|he\b|his\b|gentleman)\b|पुरुष|आदमी|मुलगा/.test(normalizedText)) {
    hints.gender = "Male";
  }

  const state = detectState(normalizedText);
  if (state) hints.state = state;

  if (/\b(rural|village|gram)\b|ग्रामीण|गांव|गाँव|खेडे|खेड्यात/.test(normalizedText)) {
    hints.residence = "Rural";
  } else if (/\b(urban|city|town|metro)\b|शहरी|शहर|नगर/.test(normalizedText)) {
    hints.residence = "Urban";
  }

  if (/\b(farmer|kisan|agricultur|crop|farm)\b|किसान|शेतकरी|खेती|शेती/.test(normalizedText)) {
    hints.isFarmer = true;
    hints.occupation = "Farmer";
  }
  if (/\b(student|studying|scholarship|college|school|university|degree)\b|छात्र|विद्यार्थी|शिक्षण|कॉलेज|विद्यालय/.test(normalizedText)) {
    hints.isStudent = true;
    hints.occupation = "Student";
  }
  if (/\b(entrepreneur|business|startup|msme|self.?employ|shop|vendor)\b|उद्यमी|उद्योजक|व्यवसाय|व्यापार|दुकानदार/.test(normalizedText)) {
    hints.isEntrepreneur = true;
    hints.occupation = "Self-employed / entrepreneur";
  }

  if (/\bwidow\b|विधवा/.test(normalizedText)) hints.isWidow = true;
  if (/\b(disab|divyang|handicap|differently.?abled|pwd)\b|विकलांग|दिव्यांग|अपंग/.test(normalizedText)) {
    hints.hasDisability = true;
  }
  if (/\b(bpl|below poverty|ration card)\b|गरीबी रेखा|राशन कार्ड|रेशन कार्ड/.test(normalizedText)) {
    hints.isBpl = true;
  }
  if (/\bbank account\b|बैंक खाता|बँक खाते|बँक अकाउंट/.test(normalizedText)) {
    hints.hasBankAccount = true;
  }

  if (!hints.occupation) {
    if (/\b(senior citizen|old age|retired|pension)\b|वरिष्ठ नागरिक|वृद्ध|निवृत्त/.test(normalizedText)) {
      hints.occupation = "Senior citizen";
    } else if (/\b(homemaker|housewife)\b|गृहिणी/.test(normalizedText)) {
      hints.occupation = "Homemaker";
    } else if (/\b(unemployed|jobless|no job)\b|बेरोजगार/.test(normalizedText)) {
      hints.occupation = "Unemployed";
    } else if (/\b(unorganised|daily wage|labour|labou?rer|casual worker)\b|असंगठित|दिहाड़ी|मजदूर|कामगार/.test(normalizedText)) {
      hints.occupation = "Unorganised worker";
    } else if (/\b(salaried|employed|job|office|company)\b|वेतनभोगी|नोकरी|कर्मचारी/.test(normalizedText)) {
      hints.occupation = "Salaried worker";
    }
  }

  if (/\b(sc\b|scheduled caste|dalit)\b|अनुसूचित जाति|दलित/.test(normalizedText)) {
    hints.caste = "SC";
  } else if (/\b(st\b|scheduled tribe|tribal|adivasi)\b|अनुसूचित जनजाति|आदिवासी/.test(normalizedText)) {
    hints.caste = "ST";
  } else if (/\bobc\b|ओबीसी|अन्य पिछड़ा वर्ग/.test(normalizedText)) {
    hints.caste = "OBC";
  } else if (/\bminority\b|अल्पसंख्यक/.test(normalizedText)) {
    hints.caste = "Minority";
  }

  const monthlyIncome = normalizedText.match(
    /(?:earn|income|salary|earning|मासिक आय|महिन्याचे उत्पन्न|दरमहा उत्पन्न)[^₹\d]*(?:rs\.?|₹|inr|रुपये)?\s*([\d,]+)\s*(?:per month|p\.?m\.?|\/month|monthly|प्रति माह|मासिक|दरमहा|महिन्याला)?/
  );
  const annualIncome = normalizedText.match(
    /(?:annual income|yearly income|वार्षिक आय|वार्षिक उत्पन्न|सालाना आय)[^₹\d]*(?:rs\.?|₹|inr|रुपये)?\s*([\d,]+)\s*(?:per year|p\.?a\.?|\/year|annual|प्रति वर्ष|वार्षिक|दरवर्षी)?/
  );

  if (monthlyIncome) {
    hints.familyIncomeAnnual = Number(monthlyIncome[1].replace(/,/g, "")) * 12;
  } else if (annualIncome) {
    hints.familyIncomeAnnual = Number(annualIncome[1].replace(/,/g, ""));
  }

  return { ...base, ...hints };
}
