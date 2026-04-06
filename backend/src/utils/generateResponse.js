function formatCurrency(price) {
  if (typeof price !== "number") {
    return "price unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(price);
}

function formatRating(wine) {
  if (typeof wine.rating !== "number") {
    return "rating unavailable";
  }

  return wine.ratingSource ? `${wine.rating}/100 from ${wine.ratingSource}` : `${wine.rating}/100`;
}

function buildDetailParts(wine, filters) {
  const parts = [];

  if (typeof wine.rating === "number") {
    parts.push(`it has a recorded professional rating of ${formatRating(wine)}`);
  }

  if (typeof wine.price === "number") {
    parts.push(`it is priced at ${formatCurrency(wine.price)}`);
  }

  if (filters.region || filters.appellation) {
    if (wine.region) {
      parts.push(`it comes from ${wine.region}`);
    }

    if (wine.appellation) {
      parts.push(`the appellation is ${wine.appellation}`);
    }
  }

  return parts;
}

function buildOccasionLead(occasion) {
  if (occasion === "gift") {
    return "For a gift, I prioritized wines with stronger ratings and a more premium price point in the dataset.";
  }

  if (occasion === "dinner") {
    return "For dinner, I prioritized strong ratings with a balanced price point in the dataset.";
  }

  if (occasion === "budget") {
    return "For a budget-focused request, I prioritized lower prices while still favoring stronger ratings in the dataset.";
  }

  return "";
}

function buildReason(wine, query) {
  const detailParts = buildDetailParts(wine, query.filters);

  if (query.mode === "most_expensive") {
    return `${wine.name} was selected because it is one of the highest-priced wines in the dataset at ${formatCurrency(wine.price)}${typeof wine.rating === "number" ? ` and it also carries a recorded rating of ${formatRating(wine)}` : ""}.`;
  }

  if (query.filters.maxPrice !== null) {
    return `${wine.name} ranks well because ${detailParts.join(", ")}, which makes it a strong fit under your price limit.`;
  }

  if (query.occasion === "budget") {
    return `${wine.name} stands out because ${detailParts.join(", ")}, giving you one of the better lower-priced options in the dataset.`;
  }

  if (query.occasion === "gift" || query.occasion === "dinner") {
    return `${wine.name} stands out because ${detailParts.join(", ")}, which makes it a strong match for this occasion based on the dataset.`;
  }

  if (query.filters.region || query.filters.appellation) {
    return `${wine.name} ranks well because ${detailParts.join(", ")}, making it one of the strongest matches for that location.`;
  }

  return `${wine.name} ranks well because ${detailParts.join(", ")}, making it one of the strongest matches in the dataset.`;
}

function buildWhyThis(wine, query) {
  const points = [];

  if (typeof wine.rating === "number") {
    points.push(`its recorded professional rating is ${formatRating(wine)}`);
  }

  if (typeof wine.price === "number") {
    points.push(`its price is ${formatCurrency(wine.price)}`);
  }

  if (wine.region) {
    points.push(`it comes from ${wine.region}`);
  }

  if (wine.appellation) {
    points.push(`its appellation is ${wine.appellation}`);
  }

  if (query.occasion === "gift") {
    return `This wine is recommended because ${points.join(", ")}, which gives it a stronger premium profile in the dataset.`;
  }

  if (query.occasion === "budget") {
    return `This wine is recommended because ${points.join(", ")}, which makes it a better lower-cost option in the dataset.`;
  }

  if (query.occasion === "dinner") {
    return `This wine is recommended because ${points.join(", ")}, which makes it a balanced option for dinner based on the dataset.`;
  }

  return `This wine is recommended because ${points.join(", ")}.`;
}

export function generateResponse(results, query) {
  if (results.length === 0) {
    return {
      answer: "I couldn’t find any wines matching that. Try adjusting your price or region.",
      results: []
    };
  }

  const enrichedResults = results.map((wine) => ({
    ...wine,
    reason: buildReason(wine, query),
    whyThis: buildWhyThis(wine, query)
  }));

  const lead = enrichedResults[0];
  const contextLead = buildOccasionLead(query.occasion);
  let answer = "";

  if (query.mode === "most_expensive") {
    answer = `${lead.name} ranks first because it is the highest-priced match in the dataset at ${formatCurrency(lead.price)}${typeof lead.rating === "number" ? ` and it also has a recorded rating of ${formatRating(lead)}` : ""}.`;
  } else if (query.filters.maxPrice !== null) {
    answer = `${lead.name} ranks first because it has one of the strongest recorded ratings among wines under ${formatCurrency(query.filters.maxPrice)}${lead.region ? ` and it comes from ${lead.region}` : ""}.`;
  } else if (query.filters.region || query.filters.appellation) {
    const location = query.filters.appellation ?? query.filters.region;
    answer = `${lead.name} ranks first because it has one of the strongest recorded ratings among wines matching ${location}${typeof lead.price === "number" ? `, while priced at ${formatCurrency(lead.price)}` : ""}.`;
  } else if (query.occasion) {
    answer = `${lead.name} ranks first because it combines a strong recorded rating${typeof lead.price === "number" ? ` with a price of ${formatCurrency(lead.price)}` : ""}${lead.region ? ` and comes from ${lead.region}` : ""}.`;
  } else {
    answer = `${lead.name} ranks first because it combines one of the strongest recorded ratings${typeof lead.price === "number" ? ` with a price of ${formatCurrency(lead.price)}` : ""}${lead.region ? ` and comes from ${lead.region}` : ""}.`;
  }

  return {
    answer: contextLead ? `${contextLead} ${answer}` : answer,
    results: enrichedResults
  };
}
