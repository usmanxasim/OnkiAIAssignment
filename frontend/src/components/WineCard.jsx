import { useState } from "react";

function formatCurrency(price) {
  if (typeof price !== "number") {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(price);
}

function formatRating(wine) {
  if (typeof wine.rating !== "number") {
    return "Top score unavailable";
  }

  return wine.ratingSource
    ? `Top score ${wine.rating}/100 (${wine.ratingSource})`
    : `Top score ${wine.rating}/100`;
}

export default function WineCard({ wine }) {
  const [showWhy, setShowWhy] = useState(false);

  return (
    <article className="wine-card">
      <div className="wine-card__header">
        <p className="wine-card__eyebrow">{wine.region}</p>
        <span className="wine-card__price">{formatCurrency(wine.price)}</span>
      </div>
      <h3>{wine.name}</h3>
      <p className="wine-card__rating">{formatRating(wine)}</p>
      {wine.description ? <p className="wine-card__description">{wine.description}</p> : null}
      <p className="wine-card__reason">{wine.reason}</p>
      <button
        className="why-button"
        type="button"
        onClick={() => setShowWhy((current) => !current)}
      >
        {showWhy ? "Hide why" : "Why this?"}
      </button>
      {showWhy ? <p className="wine-card__why">{wine.whyThis}</p> : null}
    </article>
  );
}
