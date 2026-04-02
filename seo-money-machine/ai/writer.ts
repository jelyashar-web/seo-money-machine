/**
 * Hebrew Blog Post Generator
 * Creates structured blog posts with SEO optimization using AI
 */

import * as ollama from "../lib/ollama.js";
import * as openai from "../lib/openai.js";
import * as seo from "./seo.js";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  title: string;
  slug: string;
  metaDescription: string;
  content: string;
  headings: {
    h1: string;
    h2s: string[];
    h3s: string[];
  };
  faq: FAQItem[];
  cta: string;
  keywords: string[];
  readingTime: number;
}

export interface GenerateOptions {
  wordCount?: number;
  tone?: "professional" | "casual" | "educational";
  includeImages?: boolean;
  targetAudience?: string;
}

/**
 * Generate a complete Hebrew blog post
 * @param title - The blog post title
 * @param keywords - Target keywords for SEO
 * @param options - Generation options
 * @returns Promise with complete blog post
 */
export async function generatePost(
  title: string,
  keywords: string[],
  options: GenerateOptions = {}
): Promise<BlogPost> {
  if (!title || title.trim().length === 0) {
    throw new Error("Title is required");
  }

  const wordCount = options.wordCount || 800;
  const tone = options.tone || "educational";
  const targetAudience = options.targetAudience || "קהל רחב";

  // Generate the main content
  const content = await generateContent(title, keywords, {
    wordCount,
    tone,
    targetAudience,
  });

  // Extract headings from content
  const headings = extractHeadings(content);

  // Generate FAQ section
  const faq = await generateFAQ(title, keywords);

  // Generate CTA
  const cta = generateCTA(title, keywords);

  // Calculate meta description
  const firstParagraph = content
    .replace(/#{1,6}\s+/g, "")
    .split("\n")
    .find((p) => p.trim().length > 20);
  const metaDescription = seo.optimizeDescription(
    firstParagraph || `מאמר מקיף על ${title}`
  );

  // Calculate reading time (Hebrew: ~200 words per minute)
  const totalWords = countWords(content);
  const readingTime = Math.ceil(totalWords / 200);

  // Generate slug
  const slug = seo.generateSlug(title);

  return {
    title: seo.optimizeTitle(title),
    slug,
    metaDescription,
    content: addInternalLinkPlaceholders(content, keywords),
    headings,
    faq,
    cta,
    keywords: keywords.slice(0, 5),
    readingTime,
  };
}

/**
 * Generate the main content using AI
 * @param title - Post title
 * @param keywords - Target keywords
 * @param options - Content options
 * @returns Generated content string
 */
async function generateContent(
  title: string,
  keywords: string[],
  options: {
    wordCount: number;
    tone: string;
    targetAudience: string;
  }
): Promise<string> {
  const prompt = `
כתוב מאמר מקיף בעברית בנושא: "${title}"

מילות מפתח לשילוב: ${keywords.join(", ")}

דרישות:
1. אורך: בערך ${options.wordCount} מילות
2. סגנון: ${options.tone === "professional" ? "מקצועי" : options.tone === "casual" ? "שיחתי ונגיש" : "חינוכי ומלמד"}
3. קהל יעד: ${options.targetAudience}
4. מבנה:
   - כותרת ראשית (H1) - מושכת וכוללת מילת מפתח ראשית
   - מבוא (2-3 פסקאות)
   - 3-4 כותרות משנה (H2) - כל אחת מכסה נקודה מרכזית
   - תתי-כותרות (H3) לפי הצורך
   - סיכום
   - שאלות נפוצות (5 שאלות ותשובות)
   - קריאה לפעולה (CTA)
5. שילוב מילות מפתח באופן טבעי
6. שימוש ב[[related-post-slug]] לקישורים פנימיים ב-3 מקומות
7. פסקאות קצרות (3-5 משפטים)
8. כתיבת עברית תקנית עם ניקוד אופציונלי

המאמר צריך להיות מועיל, מדויק ומותאם לקידום אורגני (SEO).

כתוב במבנה Markdown.
`;

  try {
    // Try Ollama first
    const ollamaAvailable = await ollama.isAvailable();
    if (ollamaAvailable) {
      const response = await ollama.generate(prompt, {
        model: "llama3.2",
        temperature: 0.7,
        maxTokens: 4000,
      });
      return response.content;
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
        temperature: 0.7,
        maxTokens: 4000,
      });
      return response.content;
    }
  } catch (error) {
    console.error("OpenAI fallback failed:", error);
  }

  // If both fail, generate template content
  return generateFallbackContent(title, keywords);
}

/**
 * Generate FAQ section with 5 questions and answers
 * @param title - Post title
 * @param keywords - Target keywords
 * @returns Promise with FAQ array
 */
async function generateFAQ(title: string, keywords: string[]): Promise<FAQItem[]> {
  const prompt = `
צור 5 שאלות נפוצות (FAQ) בעברית בנושא: "${title}"

מילות מפתח רלוונטיות: ${keywords.join(", ")}

דרישות:
1. השאלות צריכות להיות שאלות אמיתיות שמשתמשים ישראלים ישאלו
2. התשובות צריכות להיות תמציתיות (2-4 משפטים) ומועילות
3. שתף מידע מעשי וניתן ליישום
4. השתמש בטון ${title.includes("מדריך") ? "מלמד ומדריך" : "מקצועי אך נגיש"}

החזר JSON בלבד:
{
  "faq": [
    {
      "question": "שאלה בעברית?",
      "answer": "תשובה בעברית."
    }
  ]
}
`;

  try {
    // Try Ollama first
    const ollamaAvailable = await ollama.isAvailable();
    if (ollamaAvailable) {
      const response = await ollama.generate(prompt, {
        model: "llama3.2",
        temperature: 0.6,
        maxTokens: 1500,
      });
      return parseFAQResponse(response.content);
    }
  } catch (error) {
    console.log("Ollama FAQ failed, trying OpenAI...", error);
  }

  // Fallback to OpenAI
  try {
    const openaiAvailable = await openai.isAvailable();
    if (openaiAvailable) {
      const response = await openai.generate(prompt, {
        model: "gpt-4o-mini",
        temperature: 0.6,
        maxTokens: 1500,
      });
      return parseFAQResponse(response.content);
    }
  } catch (error) {
    console.error("OpenAI FAQ failed:", error);
  }

  // Fallback to generic FAQs
  return generateFallbackFAQ(title);
}

/**
 * Parse FAQ response from AI
 * @param content - Raw AI response
 * @returns Parsed FAQ items
 */
function parseFAQResponse(content: string): FAQItem[] {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      if (Array.isArray(data.faq)) {
        return data.faq.slice(0, 5).map((item: { question: string; answer: string }) => ({
          question: item.question?.trim() || "",
          answer: item.answer?.trim() || "",
        }));
      }
    }
  } catch (error) {
    console.error("Failed to parse FAQ response:", error);
  }

  return generateFallbackFAQ("");
}

/**
 * Generate fallback FAQ when AI is unavailable
 * @param title - Post title
 * @returns Array of 5 FAQ items
 */
function generateFallbackFAQ(title: string): FAQItem[] {
  const topic = title.split(" ").slice(0, 3).join(" ");

  return [
    {
      question: `מהו ${topic}?`,
      answer: `${topic} הוא תחום חשוב שכולל מגוון רחב של ידע וכלים מקצועיים המותאמים לצרכים השונים של לקוחות בישראל.`,
    },
    {
      question: `למי מתאים ${topic}?`,
      answer: `${topic} מתאים לכל מי שמחפש פתרונות איכותיים ומקצועיים בתחום זה, החל מלקוחות פרטיים ועד לעסקים וארגונים.`,
    },
    {
      question: `כמה עולים שירותי ${topic}?`,
      answer: `מחירי השירות נקבעים בהתאם להיקף העבודה, מורכבות הפרויקט והדרישות הספציפיות של הלקוח. אנו מציעים הצעות מחיר מותאמות אישית.`,
    },
    {
      question: `כמה זמן לוקח תהליך ${topic}?`,
      answer: `משך התהליך תלוי בגודל הפרויקט ובדרישות הספציפיות. בדרך כלל, תהליך סטנדרטי נמשך בין כמה ימים לכמה שבועות.`,
    },
    {
      question: `מדוע לבחור בשירותים שלכם ל${topic}?`,
      answer: `אנו מציעים ניסיון רב שנים, מקצועיות ללא פשרות, שירות אישי ותוצאות מוכחות. צוות המומחים שלנו מלווה אתכם לאורך כל הדרך.`,
    },
  ];
}

/**
 * Generate Hebrew CTA (Call to Action)
 * @param title - Post title
 * @param keywords - Target keywords
 * @returns CTA string in Hebrew
 */
function generateCTA(title: string, keywords: string[]): string {
  const ctas = [
    `מעוניינים לקבל מידע נוסף על ${title}? צרו קשר עוד היום ונשמח לעזור!`,
    `רוצים להתחיל לעבוד איתנו? השאירו פרטים ונחזור אליכם בהקדם.`,
    `מחפשים פתרון מקצועי ל${keywords[0] || title}? דברו איתנו עכשיו!`,
    `הצטרפו למאות הלקוחות המרוצים שלנו. צרו קשר לקבלת הצעת מחיר.`,
    `רוצים לשמוע עוד? מלאו את הטופס ונציג יצור איתכם קשר בהקדם.`,
  ];

  // Select CTA based on first keyword for consistency
  const seed = keywords.length > 0 ? keywords[0].charCodeAt(0) : title.charCodeAt(0);
  const index = seed % ctas.length;

  return ctas[index];
}

/**
 * Extract H1, H2, H3 headings from content
 * @param content - Markdown content
 * @returns Object with extracted headings
 */
function extractHeadings(content: string): BlogPost["headings"] {
  const h1Match = content.match(/^#\s+(.+)$/m);
  const h2Matches = [...content.matchAll(/^##\s+(.+)$/gm)];
  const h3Matches = [...content.matchAll(/^###\s+(.+)$/gm)];

  return {
    h1: h1Match ? h1Match[1].trim() : "",
    h2s: h2Matches.map((m) => m[1].trim()).filter(Boolean),
    h3s: h3Matches.map((m) => m[1].trim()).filter(Boolean),
  };
}

/**
 * Add internal link placeholders to content
 * @param content - Original content
 * @param keywords - Target keywords
 * @returns Content with placeholders added
 */
function addInternalLinkPlaceholders(
  content: string,
  keywords: string[]
): string {
  // If content already has placeholders, return as-is
  if (content.includes("[[")) {
    return content;
  }

  // Split content into paragraphs
  const paragraphs = content.split("\n\n");
  let placeholderCount = 0;
  const maxPlaceholders = 3;

  const modifiedParagraphs = paragraphs.map((para) => {
    if (
      placeholderCount < maxPlaceholders &&
      para.length > 100 &&
      !para.startsWith("#") &&
      Math.random() < 0.3
    ) {
      placeholderCount++;
      // Insert placeholder at end of paragraph
      return para + ` [[${keywords[placeholderCount % keywords.length] || "related-post"}]]`;
    }
    return para;
  });

  return modifiedParagraphs.join("\n\n");
}

/**
 * Generate fallback content when AI is unavailable
 * @param title - Post title
 * @param keywords - Target keywords
 * @returns Template content
 */
function generateFallbackContent(title: string, keywords: string[]): string {
  const mainKeyword = keywords[0] || title;
  const secondaryKeywords = keywords.slice(1, 4).join(", ");

  return `# ${title}

ברוכים הבאים למדריך המקיף בנושא ${title}. במאמר זה נסקור את כל הפרטים החשובים שצריך לדעת.

## מה זה ${mainKeyword}?

${mainKeyword} הוא תחום מרכזי שמושפע מגורמים רבים. [[${secondaryKeywords || "related-post"}]] מומחים בתחום זה מסייעים ללקוחות להשיג את התוצאות הטובות ביותר.

## יתרונות של ${title}

ישנם יתרונות רבים ל${mainKeyword}. הנה העיקריים שבהם:

### חיסכון בזמן

כאשר בוחרים בפתרון הנכון, ניתן לחסוך זמן יקר ולהתמקד במה שחשוב באמת.

### מקצועיות

עבודה עם מומחים בתחום מבטיחה תוצאות איכותיות. [[related-post]] הצוות המקצועי שלנו מכיר את כל ההיבטים הרלוונטיים.

### תוצאות מוכחות

הניסיון שנצבר לאורך השנים מאפשר להציע פתרונות שעובדים בפועל.

## כיצד לבחור את הפתרון הנכון

בחירת הפתרון המתאים תלויה במספר גורמים:

1. **הגדרת הצרכים** - הבנת מה באמת נדרש
2. **בדיקת אפשרויות** - השוואת פתרונות שונים
3. **קבלת החלטה** - בחירת הדרך המתאימה ביותר

## סיכום

${title} הוא תחום חשוב שדורש תשומת לב לפרטים. עם המדריך הזה, יש לך את כל הכלים להתחיל.

## שאלות נפוצות

### מהו ${mainKeyword}?

${mainKeyword} הוא תחום מקצועי שמציע פתרונות מותאמים אישית ללקוחות.

### כמה עולים שירותי ${title}?

המחירים משתנים בהתאם להיקף הפרויקט והדרישות הספציפיות. [[pricing-related]] אנו מציעים הצעות מחיר מותאמות אישית.

### לכמה זמן מתחייבים?

אנו מציעים גמישות מרבית בתנאי ההתקשרות, בהתאם לצרכי הלקוח.

---

${generateCTA(title, keywords)}
`;
}

/**
 * Count words in Hebrew text
 * @param text - Text to count
 * @returns Word count
 */
function countWords(text: string): number {
  // Remove markdown
  const cleanText = text
    .replace(/#{1,6}\s+/g, "")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/\[\[([^\]]+)\]\]/g, "$1");

  // Split by whitespace
  return cleanText
    .split(/\s+/)
    .filter((w) => w.length > 0 && /[\u0590-\u05FF\w]/.test(w)).length;
}

/**
 * Format blog post for export
 * @param post - The blog post to format
 * @returns Formatted markdown string
 */
export function formatPostAsMarkdown(post: BlogPost): string {
  const faqSection = post.faq
    .map(
      (item) => `### ${item.question}\n\n${item.answer}`
    )
    .join("\n\n");

  return `---
title: "${post.title}"
slug: "${post.slug}"
description: "${post.metaDescription}"
keywords: ${JSON.stringify(post.keywords)}
reading_time: ${post.readingTime}
---

${post.content}

## שאלות נפוצות

${faqSection}

## מה הלאה?

${post.cta}
`;
}

/**
 * Validate that post meets SEO requirements
 * @param post - The post to validate
 * @returns Array of validation messages
 */
export function validatePost(post: BlogPost): string[] {
  const issues: string[] = [];

  if (post.title.length > 60) {
    issues.push(`Title too long: ${post.title.length} chars (max 60)`);
  }

  if (post.metaDescription.length > 160) {
    issues.push(
      `Meta description too long: ${post.metaDescription.length} chars (max 160)`
    );
  }

  if (post.faq.length !== 5) {
    issues.push(`FAQ has ${post.faq.length} items (expected 5)`);
  }

  const wordCount = countWords(post.content);
  if (wordCount < 300) {
    issues.push(`Content too short: ~${wordCount} words (min 300)`);
  }

  const placeholderCount = (post.content.match(/\[\[/g) || []).length;
  if (placeholderCount < 2) {
    issues.push(`Too few internal link placeholders: ${placeholderCount} (min 2)`);
  }

  return issues;
}
