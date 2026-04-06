export function filterWines(wines, filters) {
  return wines.filter((wine) => {
    if (typeof filters.maxPrice === "number" && (typeof wine.price !== "number" || wine.price > filters.maxPrice)) {
      return false;
    }

    if (filters.region && wine.region.toLowerCase() !== filters.region.toLowerCase()) {
      return false;
    }

    if (filters.appellation && wine.appellation.toLowerCase() !== filters.appellation.toLowerCase()) {
      return false;
    }

    return true;
  });
}
