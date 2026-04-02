/**
 * SEO Optimization Module
 * Hebrew-aware SEO utilities for title, description, and content analysis
 */

/**
 * Optimize title to be under 60 characters
 * @param title - The original title
 * @returns Optimized title under 60 chars
 */
export function optimizeTitle(title: string): string {
  if (!title) return "";

  // Hebrew-aware length check (counts Unicode code points)
  const maxLength = 60;

  if (title.length <= maxLength) {
    return title.trim();
  }

  // Find the last space before the limit
  let cutPoint = maxLength;
  while (cutPoint > 0 && title[cutPoint] !== " ") {
    cutPoint--;
  }

  if (cutPoint === 0) {
    cutPoint = maxLength - 3;
  }

  return title.slice(0, cutPoint).trim() + "...";
}

/**
 * Optimize meta description to be under 160 characters
 * @param desc - The original description
 * @returns Optimized description under 160 chars
 */
export function optimizeDescription(desc: string): string {
  if (!desc) return "";

  const maxLength = 160;

  if (desc.length <= maxLength) {
    return desc.trim();
  }

  // Find the last sentence boundary or space
  let cutPoint = maxLength;
  const sentenceEndings = [". ", "! ", "? ", "; "];

  for (const ending of sentenceEndings) {
    const lastIndex = desc.lastIndexOf(ending, maxLength);
    if (lastIndex > cutPoint - 20 && lastIndex > 0) {
      cutPoint = lastIndex + 1;
      break;
    }
  }

  // If no sentence boundary found, use word boundary
  if (cutPoint === maxLength) {
    while (cutPoint > 0 && desc[cutPoint] !== " ") {
      cutPoint--;
    }
  }

  if (cutPoint === 0) {
    cutPoint = maxLength - 3;
  }

  return desc.slice(0, cutPoint).trim() + "...";
}

/**
 * Calculate keyword density in content
 * @param content - The content to analyze
 * @param keyword - The keyword to find
 * @returns Keyword density as percentage (0-100)
 */
export function calculateKeywordDensity(
  content: string,
  keyword: string
): number {
  if (!content || !keyword) return 0;

  // Normalize for Hebrew text
  const normalizedContent = content.toLowerCase().trim();
  const normalizedKeyword = keyword.toLowerCase().trim();

  // Count word occurrences
  const words = normalizedContent
    .replace(/[^\u0590-\u05FF\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);

  const totalWords = words.length;
  if (totalWords === 0) return 0;

  // Count exact keyword matches
  let keywordCount = 0;
  const keywordWords = normalizedKeyword.split(/\s+/).filter((w) => w.length > 0);

  if (keywordWords.length === 1) {
    // Single word keyword
    keywordCount = words.filter((w) => w === normalizedKeyword).length;
  } else {
    // Multi-word keyword - count occurrences in text
    const contentStr = words.join(" ");
    const regex = new RegExp(
      normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "g"
    );
    const matches = contentStr.match(regex);
    keywordCount = matches ? matches.length : 0;
  }

  return parseFloat(((keywordCount / totalWords) * 100).toFixed(2));
}

/**
 * Score readability of Hebrew text
 * Uses Hebrew-specific heuristics
 * @param hebrewText - The Hebrew text to score
 * @returns Readability score 0-100 (higher is better)
 */
export function scoreReadability(hebrewText: string): number {
  if (!hebrewText) return 0;

  const text = hebrewText.trim();
  if (text.length === 0) return 0;

  // Split into sentences (Hebrew-aware punctuation)
  const sentences = text
    .split(/[.!?;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const sentenceCount = sentences.length || 1;

  // Split into words
  const words = text
    .replace(/[^\u0590-\u05FF\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);

  const wordCount = words.length || 1;

  // Calculate average sentence length (words per sentence)
  const avgSentenceLength = wordCount / sentenceCount;

  // Calculate average word length
  const totalChars = words.reduce((sum, word) => sum + word.length, 0);
  const avgWordLength = totalChars / wordCount;

  // Hebrew readability scoring (inverted from English - simpler is better)
  // Ideal for Hebrew web content:
  // - Sentence length: 15-20 words per sentence
  // - Word length: 3-5 characters per word

  let score = 100;

  // Penalty for long sentences
  if (avgSentenceLength > 25) {
    score -= Math.min(30, (avgSentenceLength - 25) * 2);
  } else if (avgSentenceLength < 5) {
    score -= Math.min(20, (5 - avgSentenceLength) * 3);
  }

  // Penalty for long words (harder in Hebrew)
  if (avgWordLength > 6) {
    score -= Math.min(25, (avgWordLength - 6) * 5);
  }

  // Boost for paragraph breaks (indicates structure)
  const paragraphCount = text.split("\n\n").length;
  if (paragraphCount > 1 && paragraphCount < sentenceCount / 3) {
    score += 5;
  }

  // Hebrew specific: Check for vowel indicators (niqqud) - rare in modern web
  const hasVowels = /[\u05B0-\u05BC\u05C1\u05C2]/.test(text);
  if (hasVowels) {
    score -= 5; // Vowel text is harder to skim
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Extract meta keywords from content
 * @param content - The content to analyze
 * @param maxKeywords - Maximum number of keywords to return
 * @returns Array of extracted keywords
 */
export function extractKeywords(
  content: string,
  maxKeywords: number = 10
): string[] {
  if (!content) return [];

  // Common Hebrew stop words
  const stopWords = new Set([
    "ה",
    "של",
    "את",
    "על",
    "לא",
    "כי",
    "או",
    "כל",
    "גם",
    "אם",
    "הוא",
    "היא",
    "הם",
    "הן",
    "זה",
    "זאת",
    "אני",
    "אתה",
    "את",
    "אנחנו",
    "היה",
    "היתה",
    "ו",
    "ב",
    "ל",
    "כ",
    "מ",
    "the",
    "and",
    "for",
    "are",
    "but",
    "not",
    "you",
    "all",
    "any",
    "can",
    "had",
    "her",
    "was",
    "one",
    "our",
    "out",
    "day",
    "get",
    "has",
    "him",
    "his",
    "how",
    "its",
    "may",
    "new",
    "now",
    "old",
    "see",
    "two",
    "who",
    "boy",
    "did",
    "she",
    "use",
    "her",
    "way",
  ]);

  // Clean and tokenize
  const words = content
    .toLowerCase()
    .replace(/[^\u0590-\u05FF\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  // Count word frequency
  const wordFreq = new Map<string, number>();
  for (const word of words) {
    wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
  }

  // Sort by frequency and return top keywords
  return Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxKeywords)
    .map(([word]) => word);
}

/**
 * Generate slug from title
 * @param title - The title to convert
 * @returns URL-friendly slug
 */
export function generateSlug(title: string): string {
  if (!title) return "";

  return title
    .toLowerCase()
    .trim()
    .replace(/[^\u0590-\u05FF\w\s-]/g, "") // Keep Hebrew chars
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
