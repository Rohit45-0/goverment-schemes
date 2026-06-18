export const translations = {
  en: {
    // Topbar
    appTitle:    "Scheme Finder",
    appSubtitle: "India's Government Benefits Discovery",
    languageName: "English",
    officialDataTitle: "Official data from myScheme.gov.in",
    schemesIndexed: "schemes indexed",
    loading:     "Loading schemes…",
    loadError:   "Failed to load schemes. Please refresh.",

    // Language names
    langEn: "EN",
    langHi: "हि",
    langMr: "मर",

    // AI panel
    aiLabel:       "AI Profile Assistant",
    aiHeading:     "Describe the citizen in everyday language",
    aiBoundary:    "AI extracts facts. Rules decide matches.",
    aiPlaceholder: "Example: I am a 38-year-old woman from Maharashtra. I run a small tailoring business, earn about ₹18,000 per month, and have a bank account.",
    aiAnalyze:     "Analyze profile",
    aiAnalyzing:   "Analyzing…",
    aiStillNeeded: "Still needed for stronger matching:",
    aiRetry:       "Server returned an unexpected response. Please try again.",
    aiRequestFailed: "AI profile analysis failed. Please try again.",

    // Profile panel
    citizenProfile:   "Citizen Profile",
    eligibilityInputs:"Eligibility Inputs",
    quickScenarios:   "Quick scenarios",
    profileDetails:   "Profile details",
    additionalDetails:"Additional details",

    // Scenario labels
    scenarios: {
      "senior-bpl":         "Senior BPL Citizen",
      "student-low-income": "Low Income Student",
      "women-entrepreneur": "Women Entrepreneur",
      "small-farmer":       "Small Farmer",
      "unorganised-worker": "Unorganised Worker"
    },

    // Form field labels
    age:        "Age",
    gender:     "Gender",
    state:      "State",
    residence:  "Residence",
    category:   "Category",
    annualIncome:"Annual income (₹)",
    occupation: "Occupation",
    education:  "Education",
    disabilityPercentage: "Disability percentage",
    unknownOption: "Not provided",

    // Select options — Gender
    female: "Female", male: "Male", other: "Other",

    // Select options — Residence
    rural: "Rural", urban: "Urban",

    // Select options — Caste
    general: "General", sc: "SC", st: "ST", obc: "OBC", pvtg: "PVTG", minority: "Minority",

    // Select options — Occupation
    occStudent:    "Student",
    occFarmer:     "Farmer",
    occEntrepreneur:"Self-employed / entrepreneur",
    occUnorganised:"Unorganised worker",
    occSalaried:   "Salaried worker",
    occSenior:     "Senior citizen",
    occHomemaker:  "Homemaker",
    occUnemployed: "Unemployed",

    // Select options — Education
    eduBelow10: "Below 10th",
    edu10:      "10th pass",
    edu12:      "12th pass",
    eduUG:      "Undergraduate",
    eduGrad:    "Graduate",
    eduPG:      "Postgraduate",

    // Toggle labels
    bpl:         "BPL / ration card",
    studentToggle:"Student",
    farmerToggle: "Farmer",
    entrepreneurToggle:"Entrepreneur",
    disability:  "Disability",
    widow:       "Widow",
    bankAccount: "Bank account",
    yes: "Yes", no: "No",

    // Results panel
    indicativeNote:   "Indicative matching only — verify on official sources",
    recommendedSchemes:"Recommended Schemes",
    sourceNote:       "myScheme.gov.in",
    livePreview:      "Live preview",

    // Stats
    eligible:    "Eligible",
    possible:    "Possible",
    review:      "Review",
    notEligible: "Not eligible",
    closed:      "Closed",

    // Filters
    searchPlaceholder: "Search scheme, ministry, tag…",
    allStatuses:       "All statuses",
    allCategories:     "All categories",
    resetTitle:        "Reset all filters and profile",
    showingOf:         (n, t) => `Showing ${n} of ${t} schemes`,
    matchedTo:         (n)    => `${n} schemes matched to your profile`,
    showMore:          (n)    => `Show ${n} more`,

    // Scheme card
    govOfIndia:      "Government of India",
    noDescription:   "No summary available.",
    whyThisResult:   "Why this result",
    documentsNeeded: "Documents needed",
    checkOfficialPage:"Check the official page for document requirements.",
    level:           "Level",
    schemeFor:       "For",
    closes:          "Closes",
    officialPage:    "Official page",
    applyNow:        "Apply now",
    unknown:         "Unknown",
    notListed:       "Not listed",
    citizen:         "Citizen",
    score:           "score",

    match: {
      closedDate:       ({ date }) => `Scheme close date appears to be ${date}.`,
      stateRestricted:  ({ states }) => `This scheme is listed for ${states}.`,
      stateMatches:     "State coverage matches the citizen profile.",
      minAgeRequired:   ({ age }) => `Minimum age appears to be ${age}.`,
      minAgeMatches:    ({ age }) => `Age meets the apparent minimum of ${age}.`,
      maxAgeExceeded:   ({ age }) => `Maximum age appears to be ${age}.`,
      maxAgeMatches:    ({ age }) => `Age is within the apparent maximum of ${age}.`,
      bplRequired:      "BPL or ration-card status appears to be required.",
      bplMatches:       "BPL condition matches the profile.",
      studentRequired:  "Student status appears to be required.",
      studentMatches:   "Student profile matches the scheme theme.",
      farmerRequired:   "Farmer status appears to be required.",
      farmerMatches:    "Farmer profile matches the scheme theme.",
      entrepreneurRequired: "Entrepreneur or business-owner status appears to be required.",
      entrepreneurMatches:  "Entrepreneur profile matches the scheme theme.",
      disabilityRequired:   "Disability status appears to be required.",
      disabilityMatches:    "Disability profile matches the scheme theme.",
      widowRequired:        "Widow status appears to be required.",
      widowMatches:         "Widow status matches the scheme theme.",
      genderRequired:   ({ values }) => `Gender appears limited to ${values}.`,
      genderMatches:    ({ value }) => `${value} profile matches the scheme theme.`,
      casteRequired:    ({ values }) => `Category appears limited to ${values}.`,
      casteMatches:     ({ value }) => `${value} category matches the scheme theme.`,
      bankRequired:     "Bank account appears to be required.",
      bankMatches:      "Bank account requirement appears satisfied.",
      incomeExceeded:   ({ amount }) => `Annual family income appears capped at ₹${Number(amount).toLocaleString("en-IN")}.`,
      incomeMatches:    "Income is under the apparent limit.",
      lowIncomeRelevant:"Low-income profile is relevant to this financial-support scheme.",
      custom:           ({ text }) => text,
      noHardMismatch:   "No hard mismatch found. Verify detailed rules before applying."
    },

    // Empty states
    noDataTitle: "No scheme data loaded yet",
    noDataDesc:  "Run npm run seed to fetch official myScheme records.",
    noMatchTitle:"No schemes match your filters",
    noMatchDesc: "Try adjusting the search term, status filter, or category."
  },

  // ── HINDI ──────────────────────────────────────────────────────────────────
  hi: {
    appTitle:    "योजना खोजक",
    appSubtitle: "भारत की सरकारी लाभ खोज",
    languageName: "हिंदी",
    officialDataTitle: "myScheme.gov.in से आधिकारिक डेटा",
    schemesIndexed: "योजनाएं उपलब्ध",
    loading:     "योजनाएं लोड हो रही हैं…",
    loadError:   "योजनाएं लोड नहीं हो सकीं। कृपया पृष्ठ ताज़ा करें।",

    langEn: "EN", langHi: "हि", langMr: "मर",

    aiLabel:       "AI प्रोफ़ाइल सहायक",
    aiHeading:     "नागरिक को सामान्य भाषा में बताएं",
    aiBoundary:    "AI तथ्य निकालता है। नियम मिलान तय करते हैं।",
    aiPlaceholder: "उदाहरण: मैं महाराष्ट्र से 38 वर्षीय महिला हूं। मेरा एक छोटा दर्जी का व्यवसाय है और मेरे पास बैंक खाता है।",
    aiAnalyze:     "प्रोफ़ाइल विश्लेषण करें",
    aiAnalyzing:   "विश्लेषण हो रहा है…",
    aiStillNeeded: "बेहतर मिलान के लिए अभी भी आवश्यक:",
    aiRetry:       "सर्वर से अप्रत्याशित प्रतिक्रिया। कृपया पुनः प्रयास करें।",
    aiRequestFailed: "AI प्रोफ़ाइल विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।",

    citizenProfile:    "नागरिक प्रोफ़ाइल",
    eligibilityInputs: "पात्रता इनपुट",
    quickScenarios:    "त्वरित परिदृश्य",
    profileDetails:    "प्रोफ़ाइल विवरण",
    additionalDetails: "अतिरिक्त विवरण",

    scenarios: {
      "senior-bpl":         "वरिष्ठ BPL नागरिक",
      "student-low-income": "कम आय छात्र",
      "women-entrepreneur": "महिला उद्यमी",
      "small-farmer":       "छोटा किसान",
      "unorganised-worker": "असंगठित श्रमिक"
    },

    age: "आयु", gender: "लिंग", state: "राज्य", residence: "निवास",
    category: "श्रेणी", annualIncome: "वार्षिक आय (₹)",
    occupation: "व्यवसाय", education: "शिक्षा",
    disabilityPercentage: "विकलांगता प्रतिशत",
    unknownOption: "जानकारी नहीं दी गई",

    female: "महिला", male: "पुरुष", other: "अन्य",
    rural: "ग्रामीण", urban: "शहरी",
    general: "सामान्य", sc: "SC", st: "ST", obc: "OBC", pvtg: "PVTG", minority: "अल्पसंख्यक",

    occStudent:     "छात्र",
    occFarmer:      "किसान",
    occEntrepreneur:"स्व-रोजगार / उद्यमी",
    occUnorganised: "असंगठित श्रमिक",
    occSalaried:    "वेतनभोगी कर्मचारी",
    occSenior:      "वरिष्ठ नागरिक",
    occHomemaker:   "गृहिणी",
    occUnemployed:  "बेरोजगार",

    eduBelow10: "10वीं से कम", edu10: "10वीं पास", edu12: "12वीं पास",
    eduUG: "स्नातक", eduGrad: "स्नातक", eduPG: "स्नातकोत्तर",

    bpl: "BPL / राशन कार्ड", studentToggle: "छात्र", farmerToggle: "किसान",
    entrepreneurToggle: "उद्यमी", disability: "विकलांगता",
    widow: "विधवा", bankAccount: "बैंक खाता",
    yes: "हाँ", no: "नहीं",

    indicativeNote:    "केवल संकेतात्मक मिलान — आधिकारिक स्रोतों पर सत्यापित करें",
    recommendedSchemes:"अनुशंसित योजनाएं",
    sourceNote:        "myScheme.gov.in",
    livePreview:       "लाइव पूर्वावलोकन",

    eligible: "पात्र", possible: "संभावित", review: "समीक्षा",
    notEligible: "अपात्र", closed: "बंद",

    searchPlaceholder: "योजना, मंत्रालय, टैग खोजें…",
    allStatuses:       "सभी स्थितियां",
    allCategories:     "सभी श्रेणियां",
    resetTitle:        "सभी फ़िल्टर और प्रोफ़ाइल रीसेट करें",
    showingOf:         (n, t) => `${t} में से ${n} योजनाएं दिखाई जा रही हैं`,
    matchedTo:         (n)    => `${n} योजनाएं आपकी प्रोफ़ाइल से मिलती हैं`,
    showMore:          (n)    => `${n} और दिखाएं`,

    govOfIndia:       "भारत सरकार",
    noDescription:    "इस योजना का सारांश उपलब्ध नहीं है।",
    whyThisResult:    "यह परिणाम क्यों",
    documentsNeeded:  "आवश्यक दस्तावेज़",
    checkOfficialPage:"दस्तावेज़ आवश्यकताओं के लिए आधिकारिक पृष्ठ देखें।",
    level:       "स्तर", schemeFor: "के लिए", closes: "बंद होती है",
    officialPage: "आधिकारिक पृष्ठ", applyNow: "अभी आवेदन करें",
    unknown: "अज्ञात", notListed: "सूचीबद्ध नहीं", citizen: "नागरिक",
    score: "स्कोर",

    match: {
      closedDate:       ({ date }) => `योजना की अंतिम तिथि ${date} प्रतीत होती है।`,
      stateRestricted:  ({ states }) => `यह योजना ${states} के लिए सूचीबद्ध है।`,
      stateMatches:     "राज्य कवरेज नागरिक प्रोफ़ाइल से मेल खाता है।",
      minAgeRequired:   ({ age }) => `न्यूनतम आयु ${age} प्रतीत होती है।`,
      minAgeMatches:    ({ age }) => `आयु ${age} की न्यूनतम सीमा पूरी करती है।`,
      maxAgeExceeded:   ({ age }) => `अधिकतम आयु ${age} प्रतीत होती है।`,
      maxAgeMatches:    ({ age }) => `आयु ${age} की अधिकतम सीमा के भीतर है।`,
      bplRequired:      "BPL या राशन-कार्ड स्थिति आवश्यक प्रतीत होती है।",
      bplMatches:       "BPL शर्त प्रोफ़ाइल से मेल खाती है।",
      studentRequired:  "छात्र स्थिति आवश्यक प्रतीत होती है।",
      studentMatches:   "छात्र प्रोफ़ाइल योजना से मेल खाती है।",
      farmerRequired:   "किसान स्थिति आवश्यक प्रतीत होती है।",
      farmerMatches:    "किसान प्रोफ़ाइल योजना से मेल खाती है।",
      entrepreneurRequired: "उद्यमी या व्यवसाय-मालिक स्थिति आवश्यक प्रतीत होती है।",
      entrepreneurMatches:  "उद्यमी प्रोफ़ाइल योजना से मेल खाती है।",
      disabilityRequired:   "विकलांगता स्थिति आवश्यक प्रतीत होती है।",
      disabilityMatches:    "विकलांगता प्रोफ़ाइल योजना से मेल खाती है।",
      widowRequired:        "विधवा स्थिति आवश्यक प्रतीत होती है।",
      widowMatches:         "विधवा स्थिति योजना से मेल खाती है।",
      genderRequired:   ({ values }) => `लिंग ${values} तक सीमित प्रतीत होता है।`,
      genderMatches:    ({ value }) => `${value} प्रोफ़ाइल योजना से मेल खाती है।`,
      casteRequired:    ({ values }) => `श्रेणी ${values} तक सीमित प्रतीत होती है।`,
      casteMatches:     ({ value }) => `${value} श्रेणी योजना से मेल खाती है।`,
      bankRequired:     "बैंक खाता आवश्यक प्रतीत होता है।",
      bankMatches:      "बैंक खाते की आवश्यकता पूरी होती प्रतीत होती है।",
      incomeExceeded:   ({ amount }) => `वार्षिक पारिवारिक आय सीमा ₹${Number(amount).toLocaleString("hi-IN")} प्रतीत होती है।`,
      incomeMatches:    "आय स्पष्ट सीमा के भीतर है।",
      lowIncomeRelevant:"कम आय प्रोफ़ाइल इस वित्तीय सहायता योजना से संबंधित है।",
      custom:           ({ text }) => text,
      noHardMismatch:   "कोई स्पष्ट असंगति नहीं मिली। आवेदन से पहले विस्तृत नियम जांचें।"
    },

    noDataTitle: "कोई योजना डेटा नहीं मिला",
    noDataDesc:  "आधिकारिक myScheme रिकॉर्ड लाने के लिए npm run seed चलाएं।",
    noMatchTitle:"आपके फ़िल्टर से कोई योजना नहीं मिली",
    noMatchDesc: "खोज, स्थिति फ़िल्टर या श्रेणी समायोजित करें।"
  },

  // ── MARATHI ────────────────────────────────────────────────────────────────
  mr: {
    appTitle:    "योजना शोधक",
    appSubtitle: "भारताचा सरकारी लाभ शोध",
    languageName: "मराठी",
    officialDataTitle: "myScheme.gov.in वरील अधिकृत डेटा",
    schemesIndexed: "योजना उपलब्ध",
    loading:     "योजना लोड होत आहेत…",
    loadError:   "योजना लोड होऊ शकल्या नाहीत. कृपया पृष्ठ रिफ्रेश करा।",

    langEn: "EN", langHi: "हि", langMr: "मर",

    aiLabel:       "AI प्रोफाइल सहाय्यक",
    aiHeading:     "नागरिकाचे रोजच्या भाषेत वर्णन करा",
    aiBoundary:    "AI तथ्ये काढतो. नियम जुळवणी ठरवतात.",
    aiPlaceholder: "उदाहरण: मी महाराष्ट्रातील ३८ वर्षीय महिला आहे. माझा एक छोटा शिवणकाम व्यवसाय आहे आणि माझ्याकडे बँक खाते आहे.",
    aiAnalyze:     "प्रोफाइल विश्लेषण करा",
    aiAnalyzing:   "विश्लेषण होत आहे…",
    aiStillNeeded: "अधिक चांगल्या जुळणीसाठी अजून आवश्यक:",
    aiRetry:       "सर्व्हरकडून अनपेक्षित प्रतिसाद. कृपया पुन्हा प्रयत्न करा.",
    aiRequestFailed: "AI प्रोफाइल विश्लेषण अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.",

    citizenProfile:    "नागरिक प्रोफाइल",
    eligibilityInputs: "पात्रता माहिती",
    quickScenarios:    "त्वरित परिस्थिती",
    profileDetails:    "प्रोफाइल तपशील",
    additionalDetails: "अतिरिक्त तपशील",

    scenarios: {
      "senior-bpl":         "वरिष्ठ BPL नागरिक",
      "student-low-income": "कमी उत्पन्न विद्यार्थी",
      "women-entrepreneur": "महिला उद्योजक",
      "small-farmer":       "लहान शेतकरी",
      "unorganised-worker": "असंघटित कामगार"
    },

    age: "वय", gender: "लिंग", state: "राज्य", residence: "निवास",
    category: "वर्ग", annualIncome: "वार्षिक उत्पन्न (₹)",
    occupation: "व्यवसाय", education: "शिक्षण",
    disabilityPercentage: "अपंगत्व टक्केवारी",
    unknownOption: "माहिती दिलेली नाही",

    female: "महिला", male: "पुरुष", other: "इतर",
    rural: "ग्रामीण", urban: "शहरी",
    general: "सामान्य", sc: "SC", st: "ST", obc: "OBC", pvtg: "PVTG", minority: "अल्पसंख्याक",

    occStudent:     "विद्यार्थी",
    occFarmer:      "शेतकरी",
    occEntrepreneur:"स्वयंरोजगार / उद्योजक",
    occUnorganised: "असंघटित कामगार",
    occSalaried:    "वेतनधारी कर्मचारी",
    occSenior:      "वरिष्ठ नागरिक",
    occHomemaker:   "गृहिणी",
    occUnemployed:  "बेरोजगार",

    eduBelow10: "१०वी खाली", edu10: "१०वी उत्तीर्ण", edu12: "१२वी उत्तीर्ण",
    eduUG: "पदवीपूर्व", eduGrad: "पदवीधर", eduPG: "पदव्युत्तर",

    bpl: "BPL / रेशन कार्ड", studentToggle: "विद्यार्थी", farmerToggle: "शेतकरी",
    entrepreneurToggle: "उद्योजक", disability: "अपंगत्व",
    widow: "विधवा", bankAccount: "बँक खाते",
    yes: "होय", no: "नाही",

    indicativeNote:    "केवळ सूचक जुळवणी — अधिकृत स्रोतांवर सत्यापित करा",
    recommendedSchemes:"शिफारस केलेल्या योजना",
    sourceNote:        "myScheme.gov.in",
    livePreview:       "लाइव्ह पूर्वावलोकन",

    eligible: "पात्र", possible: "शक्य", review: "तपासणी",
    notEligible: "अपात्र", closed: "बंद",

    searchPlaceholder: "योजना, मंत्रालय, टॅग शोधा…",
    allStatuses:       "सर्व स्थिती",
    allCategories:     "सर्व श्रेणी",
    resetTitle:        "सर्व फिल्टर आणि प्रोफाइल रीसेट करा",
    showingOf:         (n, total) => `${total} पैकी ${n} योजना दाखवत आहे`,
    matchedTo:         (n)        => `${n} योजना तुमच्या प्रोफाइलशी जुळल्या`,
    showMore:          (n)        => `आणखी ${n} दाखवा`,

    govOfIndia:       "भारत सरकार",
    noDescription:    "या योजनेचा सारांश उपलब्ध नाही.",
    whyThisResult:    "हा निकाल का",
    documentsNeeded:  "आवश्यक कागदपत्रे",
    checkOfficialPage:"कागदपत्र आवश्यकतांसाठी अधिकृत पृष्ठ तपासा.",
    level:       "स्तर", schemeFor: "साठी", closes: "बंद होते",
    officialPage: "अधिकृत पृष्ठ", applyNow: "आता अर्ज करा",
    unknown: "अज्ञात", notListed: "सूचीबद्ध नाही", citizen: "नागरिक",
    score: "गुण",

    match: {
      closedDate:       ({ date }) => `योजनेची अंतिम तारीख ${date} दिसते.`,
      stateRestricted:  ({ states }) => `ही योजना ${states} साठी सूचीबद्ध आहे.`,
      stateMatches:     "राज्य कव्हरेज नागरिक प्रोफाइलशी जुळते.",
      minAgeRequired:   ({ age }) => `किमान वय ${age} दिसते.`,
      minAgeMatches:    ({ age }) => `वय ${age} ची किमान अट पूर्ण करते.`,
      maxAgeExceeded:   ({ age }) => `कमाल वय ${age} दिसते.`,
      maxAgeMatches:    ({ age }) => `वय ${age} च्या कमाल मर्यादेत आहे.`,
      bplRequired:      "BPL किंवा रेशन-कार्ड स्थिती आवश्यक दिसते.",
      bplMatches:       "BPL अट प्रोफाइलशी जुळते.",
      studentRequired:  "विद्यार्थी स्थिती आवश्यक दिसते.",
      studentMatches:   "विद्यार्थी प्रोफाइल योजनेशी जुळते.",
      farmerRequired:   "शेतकरी स्थिती आवश्यक दिसते.",
      farmerMatches:    "शेतकरी प्रोफाइल योजनेशी जुळते.",
      entrepreneurRequired: "उद्योजक किंवा व्यवसाय-मालक स्थिती आवश्यक दिसते.",
      entrepreneurMatches:  "उद्योजक प्रोफाइल योजनेशी जुळते.",
      disabilityRequired:   "अपंगत्व स्थिती आवश्यक दिसते.",
      disabilityMatches:    "अपंगत्व प्रोफाइल योजनेशी जुळते.",
      widowRequired:        "विधवा स्थिती आवश्यक दिसते.",
      widowMatches:         "विधवा स्थिती योजनेशी जुळते.",
      genderRequired:   ({ values }) => `लिंग ${values} पर्यंत मर्यादित दिसते.`,
      genderMatches:    ({ value }) => `${value} प्रोफाइल योजनेशी जुळते.`,
      casteRequired:    ({ values }) => `वर्ग ${values} पर्यंत मर्यादित दिसतो.`,
      casteMatches:     ({ value }) => `${value} वर्ग योजनेशी जुळतो.`,
      bankRequired:     "बँक खाते आवश्यक दिसते.",
      bankMatches:      "बँक खात्याची अट पूर्ण होते.",
      incomeExceeded:   ({ amount }) => `वार्षिक कौटुंबिक उत्पन्न मर्यादा ₹${Number(amount).toLocaleString("mr-IN")} दिसते.`,
      incomeMatches:    "उत्पन्न स्पष्ट मर्यादेत आहे.",
      lowIncomeRelevant:"कमी उत्पन्न प्रोफाइल या आर्थिक सहाय्य योजनेशी संबंधित आहे.",
      custom:           ({ text }) => text,
      noHardMismatch:   "कोणतीही स्पष्ट विसंगती आढळली नाही. अर्जापूर्वी सविस्तर नियम तपासा."
    },

    noDataTitle: "कोणताही योजना डेटा लोड झाला नाही",
    noDataDesc:  "अधिकृत myScheme नोंदी आणण्यासाठी npm run seed चालवा.",
    noMatchTitle:"तुमच्या फिल्टरशी कोणतीही योजना जुळत नाही",
    noMatchDesc: "शोध, स्थिती फिल्टर किंवा श्रेणी समायोजित करा."
  }
};
