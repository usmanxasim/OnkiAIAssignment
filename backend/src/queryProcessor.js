import { filterWines } from "./utils/filterWines.js";
import { generateResponse } from "./utils/generateResponse.js";
import { parseQuery } from "./utils/queryParser.js";
import { rankWines } from "./utils/rankWines.js";

function buildNextContext(query, results) {
  return {
    filters: query.filters,
    occasion: query.occasion,
    mode: query.mode,
    topPrice: results[0]?.price ?? null
  };
}

export function answerQuestion(question, wines, previousContext = null) {
  const parsed = parseQuery(question, wines, previousContext);

  if (parsed.type !== "query") {
    return {
      answer: parsed.message,
      results: [],
      transcript: question.trim(),
      context: previousContext
    };
  }

  const filtered = filterWines(wines, parsed.query.filters);
  const ranked = rankWines(filtered, parsed.query);
  const response = generateResponse(ranked, parsed.query);

  return {
    answer: response.answer,
    results: response.results,
    transcript: question.trim(),
    context: buildNextContext(parsed.query, response.results)
  };
}
