const today = new Date();
const schemeTextCache = new WeakMap();
const inferredRulesCache = new WeakMap();

const textFields = [
  "name",
  "shortTitle",
  "description",
  "benefits",
  "eligibility",
  "exclusions"
];

function clean(value) {
  return String(value || "").toLowerCase();
}

function includesAny(text, words) {
  return words.some((word) => text.includes(word));
}

function isDateClosed(closeDate) {
  if (!closeDate) return false;
  const parsed = new Date(closeDate);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed < today;
}

function allSchemeText(scheme) {
  const cached = schemeTextCache.get(scheme);
  if (cached) return cached;

  const text = [
    ...textFields.map((field) => scheme[field]),
    ...(scheme.tags || []),
    ...(scheme.categories || []),
    ...(scheme.subCategories || []),
    ...(scheme.documents || [])
  ]
    .map(clean)
    .join(" ");

  schemeTextCache.set(scheme, text);
  return text;
}

function inferRules(scheme) {
  const cached = inferredRulesCache.get(scheme);
  if (cached) return cached;

  const text = allSchemeText(scheme);
  const rules = { ...(scheme.rules || {}) };

  if (!rules.minAge) {
    if (includesAny(text, ["60 years or above", "60 years and above", "aged 60", "senior citizen"])) {
      rules.minAge = 60;
    } else if (includesAny(text, ["18 years", "age of 18", "aged 18"])) {
      rules.minAge = 18;
    }
  }

  if (!rules.maxAge) {
    const maxMatch = text.match(/(?:upto|up to|below|less than)\s+(\d{2})\s+years/);
    if (maxMatch) rules.maxAge = Number(maxMatch[1]);
  }

  if (includesAny(text, ["below poverty line", "bpl household", "bpl families", "ration card"])) {
    rules.bplRequired = rules.bplRequired ?? true;
  }

  if (includesAny(text, ["student", "scholarship", "education loan", "college", "school"])) {
    rules.studentRelevant = true;
    if (includesAny(text, ["scholarship", "education loan", "student should", "applicant should be a student"])) {
      rules.studentRequired = rules.studentRequired ?? true;
    }
  }

  if (includesAny(text, ["farmer", "kisan", "agriculture", "crop", "farming"])) {
    rules.farmerRelevant = true;
    if (includesAny(text, ["farmer", "kisan", "crop insurance", "kisan credit"])) {
      rules.farmerRequired = rules.farmerRequired ?? true;
    }
  }

  if (includesAny(text, ["entrepreneur", "msme", "business", "enterprise", "startup", "self employment"])) {
    rules.entrepreneurRelevant = true;
    if (includesAny(text, ["entrepreneur", "business loan", "self-employment loan", "street vendor"])) {
      rules.entrepreneurRequired = rules.entrepreneurRequired ?? true;
    }
  }

  if (includesAny(text, ["disability", "disabled", "divyang", "persons with disabilities"])) {
    rules.disabilityRelevant = true;
  }

  if (includesAny(text, ["widow", "widows"])) {
    rules.widowRequired = rules.widowRequired ?? true;
  }

  if (includesAny(text, ["women entrepreneur", "women entrepreneurs", "for women", "girl student", "female"])) {
    rules.genderRelevant = rules.genderRelevant || ["Female"];
  }

  if (includesAny(text, ["sc/st", "scheduled caste", "scheduled tribe"])) {
    rules.casteRelevant = Array.from(new Set([...(rules.casteRelevant || []), "SC", "ST"]));
  }

  if (includesAny(text, ["obc", "other backward class"])) {
    rules.casteRelevant = Array.from(new Set([...(rules.casteRelevant || []), "OBC"]));
  }

  if (includesAny(text, ["minority"])) {
    rules.casteRelevant = Array.from(new Set([...(rules.casteRelevant || []), "Minority"]));
  }

  if (includesAny(text, ["bank account", "bank account holder", "bank passbook"])) {
    rules.bankAccountRelevant = true;
  }

  inferredRulesCache.set(scheme, rules);
  return rules;
}

function checkAnyOf(group, profile) {
  let knownValueCount = 0;
  const matched = group.tests.some((test) => {
    const value = profile[test.field];
    if (!hasValue(value)) return false;
    knownValueCount += 1;
    if (Array.isArray(test.values)) return test.values.includes(value);
    return value === test.value;
  });
  return { matched, allValuesKnown: knownValueCount === group.tests.length };
}

function stateMatches(scheme, profile) {
  if (!hasValue(profile.state)) return null;
  const states = scheme.beneficiaryStates || [];
  if (!states.length || states.includes("All") || states.includes("All India")) return true;
  return states.includes(profile.state);
}

function hasValue(value) {
  return value !== null && value !== undefined && value !== "";
}

function message(code, params = {}) {
  return { code, params };
}

function addScore(result, points, code, params) {
  result.score += points;
  result.reasons.push(message(code, params));
}

function addConflict(result, code, params) {
  result.conflicts.push(message(code, params));
}

export function matchScheme(scheme, profile) {
  const rules = inferRules(scheme);
  const text = allSchemeText(scheme);
  const result = {
    scheme,
    rules,
    score: 18,
    status: "Review",
    reasons: [],
    conflicts: [],
    nextSteps: []
  };

  if (isDateClosed(scheme.closeDate)) {
    return {
      ...result,
      score: 0,
      status: "Closed",
      conflicts: [message("closedDate", { date: scheme.closeDate })]
    };
  }

  const stateMatch = stateMatches(scheme, profile);
  if (stateMatch === false) {
    addConflict(result, "stateRestricted", { states: scheme.beneficiaryStates.join(", ") });
  } else if (stateMatch === true) {
    addScore(result, 10, "stateMatches");
  }

  if (rules.minAge && hasValue(profile.age) && profile.age < rules.minAge) {
    addConflict(result, "minAgeRequired", { age: rules.minAge });
  } else if (rules.minAge && hasValue(profile.age)) {
    addScore(result, 15, "minAgeMatches", { age: rules.minAge });
  }

  if (rules.maxAge && hasValue(profile.age) && profile.age > rules.maxAge) {
    addConflict(result, "maxAgeExceeded", { age: rules.maxAge });
  } else if (rules.maxAge && hasValue(profile.age)) {
    addScore(result, 8, "maxAgeMatches", { age: rules.maxAge });
  }

  if (rules.bplRequired && profile.isBpl === false) {
    addConflict(result, "bplRequired");
  } else if (rules.bplRequired && profile.isBpl) {
    addScore(result, 18, "bplMatches");
  }

  if (rules.studentRequired && profile.isStudent === false) {
    addConflict(result, "studentRequired");
  } else if ((rules.studentRequired || rules.studentRelevant) && profile.isStudent) {
    addScore(result, rules.studentRequired ? 28 : 18, "studentMatches");
  }

  if (rules.farmerRequired && profile.isFarmer === false) {
    addConflict(result, "farmerRequired");
  } else if ((rules.farmerRequired || rules.farmerRelevant) && profile.isFarmer) {
    addScore(result, rules.farmerRequired ? 34 : 18, "farmerMatches");
  }

  if (rules.entrepreneurRequired && profile.isEntrepreneur === false) {
    addConflict(result, "entrepreneurRequired");
  } else if ((rules.entrepreneurRequired || rules.entrepreneurRelevant) && profile.isEntrepreneur) {
    addScore(result, rules.entrepreneurRequired ? 30 : 18, "entrepreneurMatches");
  }

  if (rules.disabilityRequired && profile.hasDisability === false) {
    addConflict(result, "disabilityRequired");
  } else if ((rules.disabilityRequired || rules.disabilityRelevant) && profile.hasDisability) {
    addScore(result, 16, "disabilityMatches");
  }

  if (rules.widowRequired && profile.isWidow === false) {
    addConflict(result, "widowRequired");
  } else if (rules.widowRequired && profile.isWidow) {
    addScore(result, 16, "widowMatches");
  }

  if (rules.genderRequired?.length && hasValue(profile.gender) && !rules.genderRequired.includes(profile.gender)) {
    addConflict(result, "genderRequired", { values: rules.genderRequired.join(", ") });
  } else if (rules.genderRequired?.includes(profile.gender) || rules.genderRelevant?.includes(profile.gender)) {
    addScore(result, 12, "genderMatches", { value: profile.gender });
  }

  if (rules.casteRequired?.length && hasValue(profile.caste) && !rules.casteRequired.includes(profile.caste)) {
    addConflict(result, "casteRequired", { values: rules.casteRequired.join(", ") });
  } else if (rules.casteRequired?.includes(profile.caste) || rules.casteRelevant?.includes(profile.caste)) {
    addScore(result, 12, "casteMatches", { value: profile.caste });
  }

  if (rules.bankAccountRequired && profile.hasBankAccount === false) {
    addConflict(result, "bankRequired");
  } else if ((rules.bankAccountRequired || rules.bankAccountRelevant) && profile.hasBankAccount) {
    addScore(result, 8, "bankMatches");
  }

  if (rules.incomeMax && hasValue(profile.familyIncomeAnnual) && profile.familyIncomeAnnual > rules.incomeMax) {
    addConflict(result, "incomeExceeded", { amount: rules.incomeMax });
  } else if (rules.incomeMax && hasValue(profile.familyIncomeAnnual)) {
    addScore(result, 12, "incomeMatches");
  } else if (
    hasValue(profile.familyIncomeAnnual) &&
    profile.familyIncomeAnnual <= 250000 &&
    includesAny(text, ["poor", "low income", "economic", "financial assistance"])
  ) {
    addScore(result, 8, "lowIncomeRelevant");
  }

  for (const group of rules.anyOf || []) {
    const anyOfResult = checkAnyOf(group, profile);
    if (anyOfResult.matched) {
      addScore(result, 16, "custom", { text: group.matchReason || group.label });
    } else if (anyOfResult.allValuesKnown) {
      addConflict(result, "custom", { text: group.label });
    }
  }

  if (!result.reasons.length && !result.conflicts.length) {
    result.reasons.push(message("noHardMismatch"));
  }

  if (result.conflicts.length) {
    result.status = "Not Eligible";
  } else if (result.score >= 70) {
    result.status = "Eligible";
  } else if (result.score >= 45) {
    result.status = "Possible";
  } else {
    result.status = "Review";
  }

  result.score = Math.max(0, Math.min(100, result.score));
  return result;
}

export function matchSchemes(schemes, profile) {
  const statusOrder = {
    Eligible: 0,
    Possible: 1,
    Review: 2,
    "Not Eligible": 3,
    Closed: 4
  };

  return schemes
    .map((scheme) => matchScheme(scheme, profile))
    .sort((a, b) => {
      const statusDiff = statusOrder[a.status] - statusOrder[b.status];
      if (statusDiff !== 0) return statusDiff;
      return b.score - a.score;
    });
}

export function summarizeResults(results) {
  return results.reduce(
    (summary, item) => {
      summary[item.status] = (summary[item.status] || 0) + 1;
      summary.total += 1;
      return summary;
    },
    { total: 0, Eligible: 0, Possible: 0, Review: 0, "Not Eligible": 0, Closed: 0 }
  );
}
