function getNumericPrice(price) {
  return typeof price === "number" ? price : Number.POSITIVE_INFINITY;
}

function getNumericRating(rating) {
  return typeof rating === "number" ? rating : Number.NEGATIVE_INFINITY;
}

function compareByMostExpensive(a, b) {
  const priceDiff = getNumericPrice(b.price) - getNumericPrice(a.price);
  if (priceDiff !== 0) {
    return priceDiff;
  }

  return getNumericRating(b.rating) - getNumericRating(a.rating);
}

function getOccasionScore(wine, occasion, filters) {
  const rating = typeof wine.rating === "number" ? wine.rating : 0;
  const price = typeof wine.price === "number" ? wine.price : 1000;
  const targetPrice = typeof filters.maxPrice === "number" ? filters.maxPrice : null;

  if (occasion === "gift") {
    const premiumBandBonus = price >= 40 && price <= 150 ? 8 : price > 150 ? 3 : 0;
    return rating * 3 + premiumBandBonus - price * 0.01;
  }

  if (occasion === "dinner") {
    const anchor = targetPrice ?? 60;
    const balancePenalty = Math.abs(price - anchor) * 0.08;
    return rating * 2.5 - balancePenalty;
  }

  if (occasion === "budget") {
    return rating * 1.4 - price * 0.7;
  }

  return rating * 3 - price * 0.02;
}

function compareRanked(a, b, occasion, filters) {
  const scoreDiff = getOccasionScore(b, occasion, filters) - getOccasionScore(a, occasion, filters);
  if (scoreDiff !== 0) {
    return scoreDiff;
  }

  const ratingDiff = getNumericRating(b.rating) - getNumericRating(a.rating);
  if (ratingDiff !== 0) {
    return ratingDiff;
  }

  return getNumericPrice(a.price) - getNumericPrice(b.price);
}

export function rankWines(wines, query) {
  const sortable = query.mode === "most_expensive"
    ? [...wines].sort(compareByMostExpensive)
    : wines
        .filter((wine) => typeof wine.rating === "number")
        .sort((a, b) => compareRanked(a, b, query.occasion, query.filters));

  return sortable.slice(0, 3);
}
