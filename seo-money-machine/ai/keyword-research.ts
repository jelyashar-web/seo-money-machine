//**
 * Hebrew Keyword Research Module
 * Generates long-tail keywords and analyzes difficulty using AI
 */

import * as ollama from "../lib/ollama.js";
import * as openai from "../lib/openai.js";

export interface KeywordResult {
  keyword: string;
  searchVolume?: number;
  competition?: "low" | "medium" | "high";
  difficulty: number;
}

export interface KeywordDifficulty {
  keyword: string;
  difficulty: number; // 0-100
  factors: {
    competition: number;
    searchVolume: number;
    contentQuality: number;
  };
}

/**
 * Generate 20 long-tail Hebrew keywords from a seed keyword
 * Uses Ollama primary, OpenAI fallback
 * @param seedKeyword - The main keyword to expand
 * @returns Promise with array of 20 long-tail keywords
 */
export async function generateLongTailKeywords(
  seedKeyword: string
): Promise<string[]> {
  if (!seedKeyword || seedKeyword.trim().length === 0) {
    return [];
  }

  const prompt = `
אתה מומחה SEO לשוק הישראלי.

מילת המפתח הבסיסית: "${seedKeyword}"

צור רשימה של 20 מילות מפתח זנב ארוך (long-tail) בעברית שמתחילות או כוללות את מילת המפתח הבסיסית.

דרישות:
1. כל מילת מפתח חייבת להיות בעברית בלבד
2. מילות המפתח צריכות להיות ספציפיות וממוקדות (3-6 מילים)
3. הן צריכים לייצג כוונת חיפוש ברורה של משתמשים ישראלים
4. כלול גרסאות שאלתיות ("איך", "מה", "מתי", "למה", "איפה")
5. כלול גרסאות מסחריות ("מחיר", "המלצות", "מדריך", "סקירה")
6. כלול גרסאות מיקום ("בתל אביב", "בישראל", "בקרבתי")

החזר את התוצאה כמערך JSON בלבד ללא הסברים נוספים:
{
  "keywords": [
    "מילת מפתח 1",
    "מילת מפתח 2",
    ...
  ]
}
`;

  try {
    // Try Ollama first
    const ollamaAvailable = await ollama.isAvailable();
    if (ollamaAvailable) {
      const response = await ollama.generate(prompt, {
        model: "llama3.2",
        temperature: 0.8,
        maxTokens: 1500,
      });
      return parseKeywordResponse(response.content);
    }
  } catch (error) {
    console.log("Ollama failed, trying OpenAI fallback...", error);
  }

  // Fallback to OpenAI
  try {
    const openaiAvailable = await openai.isAvailable();
    if (openaiAvailable) {
      const response = await openai.generate(prompt, {
        model: "gpt-4o-mini",
        temperature: 0.8,
        maxTokens: 1500,
      });
      return parseKeywordResponse(response.content);
    }
  } catch (error) {
    console.error("OpenAI fallback failed:", error);
  }

  // If both fail, return basic expansion
  return generateFallbackKeywords(seedKeyword);
}

/**
 * Parse keyword response from AI
 * @param content - The raw AI response
 * @returns Array of parsed keywords
 */
function parseKeywordResponse(content: string): string[] {
  try {
    // Try to extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      if (Array.isArray(data.keywords)) {
        return data.keywords.slice(0, 20);
      }
    }

    // Fallback: parse line by line
    const lines = content
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("{"));

    const keywords: string[] = [];
    for (const line of lines) {
      // Remove numbers, quotes, and dashes
      const cleaned = line
        .replace(/^\d+[.\-)\s]*/, "")
        .replace(/^["']|["']$/g, "")
        .replace(/,$/, "")
        .trim();

      if (cleaned.length > 0 && cleaned.length < 100) {
        keywords.push(cleaned);
      }
    }

    return keywords.slice(0, 20);
  } catch (error) {
    console.error("Failed to parse keyword response:", error);
    return [];
  }
}

/**
 * Generate fallback keywords when AI is unavailable
 * @param seedKeyword - The seed keyword
 * @returns Array of basic expanded keywords
 */
function generateFallbackKeywords(seedKeyword: string): string[] {
  const prefixes = [
    "איך",
    "מהו",
    "מדריך ל",
    "המלצות ל",
    "ביקורת על",
    "מחיר של",
    "חנות",
    "קניית",
    "שירותי",
    "חברת",
    "מומחה",
    "מתחילים ל",
    "טיפים ל",
    "יתרונות של",
    "חסרונות של",
  ];

  const suffixes = [
    "בתל אביב",
    "בירושלים",
    "בישראל",
    "2024",
    "מחירים",
    "המלצות",
    "ביקורות",
    "מקצועי",
    "זול",
    "איכותי",
    "מהיר",
    "אמין",
  ];

  const keywords: string[] = [];

  // Add prefixed variations
  for (const prefix of prefixes) {
    keywords.push(`${prefix} ${seedKeyword}`);
  }

  // Add suffixed variations
  for (const suffix of suffixes) {
    keywords.push(`${seedKeyword} ${suffix}`);
  }

  // Add combined variations
  for (const prefix of prefixes.slice(0, 5)) {
    for (const suffix of suffixes.slice(0, 4)) {
      keywords.push(`${prefix} ${seedKeyword} ${suffix}`);
    }
  }

  return keywords.slice(0, 20);
}

/**
 * Analyze keyword difficulty using AI
 * @param keyword - The keyword to analyze
 * @returns Promise with difficulty analysis
 */
export async function analyzeKeywordDifficulty(
  keyword: string
): Promise<KeywordDifficulty> {
  if (!keyword || keyword.trim().length === 0) {
    return {
      keyword: "",
      difficulty: 0,
      factors: { competition: 0, searchVolume: 0, contentQuality: 0 },
    };
  }

  const prompt = `
אתה מומחה SEO לשוק הישראלי.

נתח את רמת התחרותיות של מילת המפתח: "${keyword}"

הערך את הקשיים הבאים בטווח 0-100:
1. תחרות (competition) - כמות אתרים מתחרים
2. נפח חיפוש (searchVolume) - פופולריות מילת המפתח
3. איכות תוכן (contentQuality) - רמת הקושי ליצור תוכן מוביל

דרישות:
- החזר JSON בלבד ללא הסברים
- הערכות צריכות להיות ריאליסטיות לשוק הישראלי
- קח בחשבון שהשוק הישראלי קטן יותר ותחרותי פחות מארה"ב

פורמט JSON:
{
  "difficulty": 65,
  "factors": {
    "competition": 70,
    "searchVolume": 60,
    "contentQuality": 65
  },
  "reasoning": "קצר"
}
`;

  try {
    // Try Ollama first
    const ollamaAvailable = await ollama.isAvailable();
    if (ollamaAvailable) {
      const response = await ollama.generate(prompt, {
        model: "llama3.2",
        temperature: 0.5,
        maxTokens: 800,
      });
      return parseDifficultyResponse(keyword, response.content);
    }
  } catch (error) {
    console.log("Ollama failed, trying OpenAI fallback...", error);
  }

  // Fallback to OpenAI
  try {
    const openaiAvailable = await openai.isAvailable();
    if (openaiAvailable) {
      const response = await openai.generate(prompt, {
        model: "gpt-4o-mini",
        temperature: 0.5,
        maxTokens: 800,
      });
      return parseDifficultyResponse(keyword, response.content);
    }
  } catch (error) {
    console.error("OpenAI fallback failed:", error);
  }

  // If both fail, return estimated difficulty
  return estimateDifficultyFallback(keyword);
}

/**
 * Parse difficulty response from AI
 * @param keyword - The original keyword
 * @param content - The AI response
 * @returns Parsed difficulty result
 */
function parseDifficultyResponse(
  keyword: string,
  content: string
): KeywordDifficulty {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      return {
        keyword,
        difficulty: clampNumber(data.difficulty, 0, 100),
        factors: {
          competition: clampNumber(data.factors?.competition, 0, 100),
          searchVolume: clampNumber(data.factors?.searchVolume, 0, 100),
          contentQuality: clampNumber(data.factors?.contentQuality, 0, 100),
        },
      };
    }
  } catch (error) {
    console.error("Failed to parse difficulty response:", error);
  }

  return estimateDifficultyFallback(keyword);
}

/**
 * Clamp number to range
 * @param value - Value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
function clampNumber(value: number, min: number, max: number): number {
  if (typeof value !== "number" || isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Estimate keyword difficulty using heuristics
 * @param keyword - The keyword to estimate
 * @returns Estimated difficulty
 */
function estimateDifficultyFallback(keyword: string): KeywordDifficulty {
  const lowerKeyword = keyword.toLowerCase();

  // Base difficulty
  let difficulty = 30;

  // Adjust based on keyword length (longer = less competitive)
  const wordCount = keyword.split(/\s+/).length;
  if (wordCount >= 4) {
    difficulty -= 20;
  } else if (wordCount >= 3) {
    difficulty -= 10;
  } else if (wordCount === 1) {
    difficulty += 30;
  }

  // Adjust based on commercial terms
  const commercialTerms = [
    "קנייה",
    "מחיר",
    "חנות",
    "שירות",
    "עסק",
    "חברה",
    "הזמנה",
    "לקנות",
  ];
  const hasCommercialTerms = commercialTerms.some((term) =
    lowerKeyword.includes(term)
  );
  if (hasCommercialTerms) {
    difficulty += 15;
  }

  // Adjust based on question words (usually easier)
  const questionWords = ["איך", "מה", "מתי", "למה", "איפה", "מי"];
  const isQuestion = questionWords.some((word) =
    lowerKeyword.startsWith(word)
  );
  if (isQuestion) {
    difficulty -= 10;
  }

  // Adjust based on location specificity
  const locations = [
    "תל אביב",
    "ירושלים",
    "חיפה",
    "באר שבע",
    "רמת גן",
    "גבעתיים",
    "פתח תקווה",
  ];
  const hasLocation = locations.some((loc) =
    lowerKeyword.includes(loc.toLowerCase())
  );
  if (hasLocation) {
    difficulty -= 15;
  }

  // Ensure within bounds
  difficulty = Math.max(10, Math.min(95, difficulty));

  // Distribute across factors
  return {
    keyword,
    difficulty,
    factors: {
      competition: Math.round(difficulty * 0.9),
      searchVolume: Math.round(difficulty * 1.1),
      contentQuality: Math.round(difficulty),
    },
  };
}

/**
 * Get keyword suggestions based on a topic
 * @param topic - The general topic
 * @returns Promise with related keywords
 */
export async function getKeywordSuggestions(
  topic: string
): Promise<KeywordResult[]> {
  const keywords = await generateLongTailKeywords(topic);

  // Get difficulty for each keyword (limit to avoid rate limits)
  const results: KeywordResult[] = [];
  const limit = Math.min(keywords.length, 10);

  for (let i = 0; i < limit; i++) {
    const difficulty = await analyzeKeywordDifficulty(keywords[i]);
    results.push({
      keyword: difficulty.keyword,
      difficulty: difficulty.difficulty,
      competition:
        difficulty.difficulty < 40
          ? "low"
          : difficulty.difficulty < 70
            ? "medium"
          : "high",
    });

    // Small delay to avoid overwhelming the API
    if (i < limit - 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  // Add remaining keywords without difficulty analysis
  for (let i = limit; i < keywords.length; i++) {
    results.push({
      keyword: keywords[i],
      difficulty: 0,
    });
  }

  return results;
}

/**
 * Filter keywords by difficulty range
 * @param keywords - Keywords to filter
 * @param minDifficulty - Minimum difficulty (0-100)
 * @param maxDifficulty - Maximum difficulty (0-100)
 * @returns Filtered keywords
 */
export function filterByDifficulty(
  keywords: KeywordResult[],
  minDifficulty: number,
  maxDifficulty: number
): KeywordResult[] {
  return keywords.filter(
    (k) => k.difficulty >= minDifficulty && k.difficulty <= maxDifficulty
  );
}

/**
 * Sort keywords by difficulty (easiest first)
 * @param keywords - Keywords to sort
 * @returns Sorted keywords
 */
export function sortByDifficulty(
  keywords: KeywordResult[],
  ascending: boolean = true
): KeywordResult[] {
  return [...keywords].sort((a, b) =>
    ascending ? a.difficulty - b.difficulty : b.difficulty - a.difficulty
  );
}
