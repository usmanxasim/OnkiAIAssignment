const AMBIGUOUS_PATTERNS = [
  /something nice/i,
  /good wine/i,
  /recommend something/i,
  /^recommend$/i,
  /^something good$/i,
  /^nice wine$/i
];

const UNSUPPORTED_PATTERNS = [
  /pair|pairs|pairing/i,
  /steak|beef|chicken|fish|seafood|dessert/i,
  /sweet|dry|organic|biodynamic/i
];

const OCCASION_KEYWORDS = {
  gift: ["gift", "housewarming", "present"],
  dinner: ["date", "dinner"],
  budget: ["cheap", "budget"]
};

function getUniqueValues(wines, field) {
  return [...new Set(wines.map((wine) => wine[field]).filter(Boolean))].sort((a, b) => b.length - a.length);
}

function detectFieldMatch(question, values) {
  const lowered = question.toLowerCase();
  return values.find((value) => lowered.includes(value.toLowerCase())) ?? null;
}

function extractPriceLimit(question) {
  const match = question.match(/(?:under|below|less than|up to|max(?:imum)? of?)\s*\$?\s*(\d+)/i);
  return match ? Number(match[1]) : null;
}

function detectOccasion(question) {
  const lowered = question.toLowerCase();

  for (const [occasion, keywords] of Object.entries(OCCASION_KEYWORDS)) {
    if (keywords.some((keyword) => lowered.includes(keyword))) {
      return occasion;
    }
  }

  return null;
}

function isAmbiguous(question) {
  return AMBIGUOUS_PATTERNS.some((pattern) => pattern.test(question));
}

function isUnsupported(question) {
  return UNSUPPORTED_PATTERNS.some((pattern) => pattern.test(question));
}

function isCheaperFollowUp(question) {
  return /cheaper|less expensive|lower price|more affordable|budget option/i.test(question);
}

function buildCheaperFollowUp(previousContext) {
  if (!previousContext) {
    return null;
  }

  const previousLimit = previousContext.filters?.maxPrice;
  const previousTopPrice = previousContext.topPrice;
  const basis = typeof previousLimit === "number" ? previousLimit : previousTopPrice;

  if (typeof basis !== "number") {
    return null;
  }

  const loweredPrice = Math.max(10, Math.floor(basis * 0.75));

  return {
    maxPrice: loweredPrice,
    region: previousContext.filters?.region ?? null,
    appellation: previousContext.filters?.appellation ?? null,
    occasion: previousContext.occasion ?? null,
    reusedContext: true
  };
}

export function parseQuery(question, wines, previousContext = null) {
  const cleanedQuestion = question.trim();

  if (!cleanedQuestion) {
    return {
      type: "clarify",
      message: "Can you specify a price range, region, or occasion?"
    };
  }

  if (isUnsupported(cleanedQuestion)) {
    return {
      type: "insufficient",
      message: "I don't have enough information in the dataset to answer that."
    };
  }

  if (isAmbiguous(cleanedQuestion)) {
    return {
      type: "clarify",
      message: "Can you specify a price range, region, or occasion?"
    };
  }

  const cheaperFollowUp = isCheaperFollowUp(cleanedQuestion)
    ? buildCheaperFollowUp(previousContext)
    : null;

  const regionValues = getUniqueValues(wines, "region");
  const appellationValues = getUniqueValues(wines, "appellation");
  const maxPrice = cheaperFollowUp?.maxPrice ?? extractPriceLimit(cleanedQuestion);
  const region = cheaperFollowUp?.region ?? detectFieldMatch(cleanedQuestion, regionValues);
  const appellation = cheaperFollowUp?.appellation ?? detectFieldMatch(cleanedQuestion, appellationValues);
  const occasion = cheaperFollowUp?.occasion ?? detectOccasion(cleanedQuestion);

  const lowered = cleanedQuestion.toLowerCase();
  const wantsMostExpensive = /(most expensive|priciest|highest priced)/.test(lowered);
  const wantsTopRated = /(best|top|highest rated|best value)/.test(lowered) || Boolean(maxPrice || region || appellation || occasion);

  if (!wantsMostExpensive && !wantsTopRated && !maxPrice && !region && !appellation && !occasion) {
    return {
      type: "clarify",
      message: "Can you specify a price range, region, or occasion?"
    };
  }

  return {
    type: "query",
    query: {
      question: cleanedQuestion,
      filters: {
        maxPrice: maxPrice ?? null,
        region: region ?? null,
        appellation: appellation ?? null
      },
      occasion,
      mode: wantsMostExpensive ? "most_expensive" : "ranked",
      reusedContext: Boolean(cheaperFollowUp?.reusedContext)
    }
  };
}
