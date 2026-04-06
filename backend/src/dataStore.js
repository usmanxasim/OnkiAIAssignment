import path from "node:path";
import { fileURLToPath } from "node:url";
import xlsx from "xlsx";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workbookPath = path.resolve(__dirname, "../../Assignment wine dataset.xlsx");

function extractNumber(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number.parseFloat(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function asText(value) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return String(value).trim();
}

function parseProfessionalRatings(rawValue) {
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((entry) => ({
        source: entry.source ?? "",
        score: extractNumber(entry.score),
        maxScore: extractNumber(entry.max_score),
        note: entry.note ?? ""
      }))
      .filter((entry) => typeof entry.score === "number");
  } catch {
    return [];
  }
}

function normalizeWine(record, index) {
  const ratings = parseProfessionalRatings(record.professional_ratings);
  const topRating = ratings.reduce((best, entry) => {
    if (!best || entry.score > best.score) {
      return entry;
    }

    return best;
  }, null);

  return {
    id: String(record.Id || `wine-${index + 1}`),
    name: asText(record.Name) || `Wine ${index + 1}`,
    price: extractNumber(record.Retail),
    region: asText(record.Region) || "Unknown region",
    country: asText(record.Country),
    appellation: asText(record.Appellation),
    producer: asText(record.Producer),
    varietal: asText(record.Varietal),
    vintage: extractNumber(record.Vintage),
    color: asText(record.color),
    volumeMl: extractNumber(record.volume_ml),
    rating: topRating?.score ?? null,
    ratingSource: topRating?.source ?? "",
    description: topRating?.note ?? "",
    professionalRatings: ratings
  };
}

export async function loadWines() {
  const workbook = xlsx.readFile(workbookPath);
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    throw new Error("The dataset workbook does not contain any sheets.");
  }

  const rows = xlsx.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
    defval: ""
  });

  return rows.map(normalizeWine);
}
