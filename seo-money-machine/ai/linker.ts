/**
 * Internal Linking Automation Module
 * Finds related posts and inserts internal links with Hebrew RTL support
 */

export interface Post {
  id: string;
  title: string;
  slug: string;
  tags?: string[];
  keywords?: string[];
  excerpt?: string;
}

export interface RelatedPost extends Post {
  relevanceScore: number;
}

export interface LinkInsertion {
  originalText: string;
  linkText: string;
  post: Post;
}

/**
 * Find related posts based on tags and keywords matching
 * @param postId - The current post ID to find related content for
 * @param allPosts - Array of all available posts
 * @returns Array of 3-5 related posts sorted by relevance
 */
export function findRelatedPosts(
  postId: string,
  allPosts: Post[]
): RelatedPost[] {
  if (!postId || !allPosts || allPosts.length === 0) {
    return [];
  }

  const currentPost = allPosts.find((p) => p.id === postId);
  if (!currentPost) {
    return [];
  }

  // Get current post's tags and keywords
  const currentTags = new Set((currentPost.tags || []).map((t) => t.toLowerCase()));
  const currentKeywords = new Set(
    (currentPost.keywords || []).map((k) => k.toLowerCase())
  );

  // Calculate relevance scores for all other posts
  const scoredPosts: RelatedPost[] = allPosts
    .filter((p) => p.id !== postId) // Exclude current post
    .map((post) => {
      let score = 0;

      // Tag matching (weight: 3 points per match)
      const postTags = (post.tags || []).map((t) => t.toLowerCase());
      for (const tag of postTags) {
        if (currentTags.has(tag)) {
          score += 3;
        }
      }

      // Keyword matching (weight: 2 points per match)
      const postKeywords = (post.keywords || []).map((k) => k.toLowerCase());
      for (const keyword of postKeywords) {
        if (currentKeywords.has(keyword)) {
          score += 2;
        }
      }

      // Title word overlap (weight: 1 point per word)
      const currentTitleWords = new Set(
        currentPost.title
          .toLowerCase()
          .replace(/[^\u0590-\u05FF\w\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 2)
      );
      const postTitleWords = post.title
        .toLowerCase()
        .replace(/[^\u0590-\u05FF\w\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2);

      for (const word of postTitleWords) {
        if (currentTitleWords.has(word)) {
          score += 1;
        }
      }

      return {
        ...post,
        relevanceScore: score,
      };
    });

  // Sort by relevance score descending
  scoredPosts.sort((a, b) => b.relevanceScore - a.relevanceScore);

  // Return top 3-5 posts (minimum 3, maximum 5)
  const minResults = 3;
  const maxResults = 5;

  // Filter to posts with at least some relevance
  const relevantPosts = scoredPosts.filter((p) => p.relevanceScore > 0);

  if (relevantPosts.length >= minResults) {
    return relevantPosts.slice(0, maxResults);
  }

  // If not enough relevant posts, include posts with 0 score
  const remainingNeeded = minResults - relevantPosts.length;
  const zeroScorePosts = scoredPosts
    .filter((p) => p.relevanceScore === 0)
    .slice(0, remainingNeeded)
    .map((p) => ({ ...p, relevanceScore: 0.1 })); // Give tiny score for ordering

  return [...relevantPosts, ...zeroScorePosts].slice(0, maxResults);
}

/**
 * Calculate text similarity using Jaccard index for Hebrew text
 * @param text1 - First text to compare
 * @param text2 - Second text to compare
 * @returns Similarity score 0-1
 */
function calculateSimilarity(text1: string, text2: string): number {
  if (!text1 || !text2) return 0;

  const words1 = new Set(
    text1
      .toLowerCase()
      .replace(/[^\u0590-\u05FF\w\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );

  const words2 = new Set(
    text2
      .toLowerCase()
      .replace(/[^\u0590-\u05FF\w\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );

  const intersection = new Set([...words1].filter((w) => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / (union.size || 1);
}

/**
 * Insert internal links by replacing placeholders with markdown links
 * @param content - The content containing [[placeholder]] links
 * @param relatedPosts - Array of related posts to link to
 * @returns Content with placeholders replaced by markdown links
 */
export function insertInternalLinks(
  content: string,
  relatedPosts: Post[]
): string {
  if (!content || !relatedPosts || relatedPosts.length === 0) {
    return content;
  }

  // Match [[placeholder]] pattern
  const placeholderRegex = /\[\[([^\]]+)\]\]/g;

  let linkIndex = 0;
  const result = content.replace(placeholderRegex, (match, placeholder) => {
    // Cycle through related posts if more placeholders than posts
    const post = relatedPosts[linkIndex % relatedPosts.length];
    linkIndex++;

    // Use the placeholder text or post title as link text
    const linkText = placeholder.trim() || post.title;

    // Create markdown link
    return `[${linkText}](/blog/${post.slug})`;
  });

  return result;
}

/**
 * Suggest anchor text for linking to a specific post
 * @param post - The post to link to
 * @param contextText - Optional context text to find relevant anchor text
 * @returns Suggested anchor text
 */
export function suggestAnchorText(
  post: Post,
  contextText?: string
): string {
  if (!post) return "";

  // Priority: title, then excerpt, then keywords
  if (post.title) {
    // Truncate if too long (keep under 6 words for link text)
    const words = post.title.split(/\s+/);
    if (words.length <= 6) {
      return post.title;
    }
    return words.slice(0, 5).join(" ") + "...";
  }

  if (post.excerpt) {
    const excerpt = post.excerpt.split(/\s+/).slice(0, 5).join(" ");
    return excerpt + "...";
  }

  if (post.keywords && post.keywords.length > 0) {
    return post.keywords[0];
  }

  return post.slug.replace(/-/g, " ");
}

/**
 * Find optimal link placement in content for a related post
 * @param content - The content to analyze
 * @param post - The post to find placement for
 * @returns Position in content where link should be inserted
 */
export function findLinkPlacement(content: string, post: Post): number {
  if (!content || !post) return -1;

  // Find paragraph boundaries
  const paragraphs = content.split(/\n\n+/);
  let charPosition = 0;

  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i];

    // Check if paragraph contains keywords from the post
    const paraLower = paragraph.toLowerCase();
    const hasMatch = (post.keywords || []).some((k) =>
      paraLower.includes(k.toLowerCase())
    );

    if (hasMatch) {
      // Return position after first sentence in this paragraph
      const firstSentenceEnd = paragraph.search(/[.!?]\s+/);
      if (firstSentenceEnd > 0) {
        return charPosition + firstSentenceEnd + 2;
      }
      return charPosition + paragraph.length;
    }

    charPosition += paragraph.length + 2; // +2 for \n\n
  }

  // Fallback: return position at end of first paragraph
  const firstParaEnd = paragraphs[0]?.length || 0;
  return firstParaEnd;
}

/**
 * Validate that all internal links point to valid posts
 * @param content - The content to validate
 * @param allPosts - Array of all valid posts
 * @returns Array of broken link slugs
 */
export function validateInternalLinks(
  content: string,
  allPosts: Post[]
): string[] {
  if (!content || !allPosts) return [];

  const validSlugs = new Set(allPosts.map((p) => p.slug));
  const brokenLinks: string[] = [];

  // Match markdown links: [text](/blog/slug)
  const linkRegex = /\[([^\]]+)\]\(\/blog\/([^\)]+)\)/g;
  let match;

  while ((match = linkRegex.exec(content)) !== null) {
    const slug = match[2];
    if (!validSlugs.has(slug)) {
      brokenLinks.push(slug);
    }
  }

  return [...new Set(brokenLinks)]; // Remove duplicates
}

/**
 * Count internal links in content
 * @param content - The content to analyze
 * @returns Number of internal links found
 */
export function countInternalLinks(content: string): number {
  if (!content) return 0;

  const linkRegex = /\[([^\]]+)\]\(\/blog\/[^\)]+\)/g;
  const matches = content.match(linkRegex);
  return matches ? matches.length : 0;
}
