/**
 * Affiliate Link Management Module
 * Tracks clicks, conversions, and manages affiliate link storage
 */

import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

// Affiliate link schema
export const AffiliateLinkSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(100),
  originalUrl: z.string().url(),
  affiliateUrl: z.string().url(),
  provider: z.string(),
  category: z.string(),
  commissionRate: z.number().min(0).max(100).optional(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
  clicks: z.number().default(0),
  conversions: z.number().default(0),
  revenue: z.number().default(0),
});

export type AffiliateLink = z.infer<typeof AffiliateLinkSchema>;

// UTM parameters schema
export const UTMParamsSchema = z.object({
  source: z.string().default('blog'),
  medium: z.string().default('affiliate'),
  campaign: z.string().optional(),
  content: z.string().optional(),
  term: z.string().optional(),
});

export type UTMParams = z.infer<typeof UTMParamsSchema>;

// Click event schema
export const AffiliateClickSchema = z.object({
  id: z.string().uuid(),
  linkId: z.string().uuid(),
  timestamp: z.date(),
  ip: z.string().optional(),
  userAgent: z.string().optional(),
  referrer: z.string().optional(),
  utm: UTMParamsSchema.optional(),
  converted: z.boolean().default(false),
  conversionValue: z.number().default(0),
});

export type AffiliateClick = z.infer<typeof AffiliateClickSchema>;

// In-memory storage (replace with database in production)
const affiliateLinks = new Map<string, AffiliateLink>();
const clickEvents: AffiliateClick[] = [];
const slugToId = new Map<string, string>();

/**
 * Initialize affiliate module with existing links
 */
export function initializeAffiliateLinks(links: AffiliateLink[]): void {
  links.forEach((link) => {
    affiliateLinks.set(link.id, link);
    slugToId.set(link.slug, link.id);
  });
}

/**
 * Create a new affiliate link
 */
export function createAffiliateLink(
  data: Omit<AffiliateLink, 'id' | 'clicks' | 'conversions' | 'revenue' | 'createdAt' | 'updatedAt'>
): AffiliateLink {
  const link: AffiliateLink = {
    id: uuidv4(),
    ...data,
    clicks: 0,
    conversions: 0,
    revenue: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Validate
  AffiliateLinkSchema.parse(link);

  affiliateLinks.set(link.id, link);
  slugToId.set(link.slug, link.id);

  return link;
}

/**
 * Get affiliate link by ID
 */
export function getAffiliateLinkById(id: string): AffiliateLink | undefined {
  return affiliateLinks.get(id);
}

/**
 * Get affiliate link by slug
 */
export function getAffiliateLinkBySlug(slug: string): AffiliateLink | undefined {
  const id = slugToId.get(slug);
  if (id) {
    return affiliateLinks.get(id);
  }
  return undefined;
}

/**
 * Get all affiliate links
 */
export function getAllAffiliateLinks(options?: { activeOnly?: boolean; category?: string }): AffiliateLink[] {
  let links = Array.from(affiliateLinks.values());

  if (options?.activeOnly) {
    links = links.filter((l) => l.isActive);
  }

  if (options?.category) {
    links = links.filter((l) => l.category === options.category);
  }

  return links.sort((a, b) => b.clicks - a.clicks);
}

/**
 * Update affiliate link
 */
export function updateAffiliateLink(
  id: string,
  updates: Partial<Omit<AffiliateLink, 'id' | 'createdAt' | 'updatedAt'>>
): AffiliateLink | undefined {
  const link = affiliateLinks.get(id);
  if (!link) return undefined;

  // Handle slug change
  if (updates.slug && updates.slug !== link.slug) {
    slugToId.delete(link.slug);
    slugToId.set(updates.slug, id);
  }

  const updated: AffiliateLink = {
    ...link,
    ...updates,
    updatedAt: new Date(),
  };

  affiliateLinks.set(id, updated);
  return updated;
}

/**
 * Delete affiliate link
 */
export function deleteAffiliateLink(id: string): boolean {
  const link = affiliateLinks.get(id);
  if (!link) return false;

  slugToId.delete(link.slug);
  affiliateLinks.delete(id);
  return true;
}

/**
 * Track a click on an affiliate link
 */
export function trackAffiliateClick(
  linkId: string,
  clickData: Omit<AffiliateClick, 'id' | 'linkId' | 'timestamp' | 'converted' | 'conversionValue'>
): AffiliateClick | null {
  const link = affiliateLinks.get(linkId);
  if (!link || !link.isActive) return null;

  const click: AffiliateClick = {
    id: uuidv4(),
    linkId,
    timestamp: new Date(),
    converted: false,
    conversionValue: 0,
    ...clickData,
  };

  clickEvents.push(click);

  // Update link stats
  link.clicks++;
  link.updatedAt = new Date();
  affiliateLinks.set(linkId, link);

  return click;
}

/**
 * Track a conversion from an affiliate link
 */
export function trackAffiliateConversion(
  clickId: string,
  conversionValue: number
): AffiliateClick | null {
  const click = clickEvents.find((c) => c.id === clickId);
  if (!click || click.converted) return null;

  click.converted = true;
  click.conversionValue = conversionValue;

  const link = affiliateLinks.get(click.linkId);
  if (link) {
    link.conversions++;
    link.revenue += conversionValue * (link.commissionRate || 0) / 100;
    link.updatedAt = new Date();
    affiliateLinks.set(link.id, link);
  }

  return click;
}

/**
 * Generate affiliate URL with UTM parameters
 */
export function generateAffiliateUrl(
  slug: string,
  utm?: Partial<UTMParams>
): string | null {
  const link = getAffiliateLinkBySlug(slug);
  if (!link || !link.isActive) return null;

  const params = UTMParamsSchema.parse({
    source: 'blog',
    medium: 'affiliate',
    ...utm,
  });

  const url = new URL(link.affiliateUrl);
  url.searchParams.set('utm_source', params.source);
  url.searchParams.set('utm_medium', params.medium);
  if (params.campaign) url.searchParams.set('utm_campaign', params.campaign);
  if (params.content) url.searchParams.set('utm_content', params.content);
  if (params.term) url.searchParams.set('utm_term', params.term);

  return url.toString();
}

/**
 * Get click statistics for a link
 */
export function getLinkStats(linkId: string): {
  totalClicks: number;
  uniqueClicks: number;
  conversions: number;
  conversionRate: number;
  revenue: number;
} {
  const link = affiliateLinks.get(linkId);
  if (!link) {
    return { totalClicks: 0, uniqueClicks: 0, conversions: 0, conversionRate: 0, revenue: 0 };
  }

  const linkClicks = clickEvents.filter((c) => c.linkId === linkId);
  const uniqueIps = new Set(linkClicks.map((c) => c.ip).filter(Boolean));

  return {
    totalClicks: link.clicks,
    uniqueClicks: uniqueIps.size,
    conversions: link.conversions,
    conversionRate: link.clicks > 0 ? (link.conversions / link.clicks) * 100 : 0,
    revenue: link.revenue,
  };
}

/**
 * Get top performing links
 */
export function getTopPerformingLinks(
  limit: number = 10,
  metric: 'clicks' | 'conversions' | 'revenue' = 'revenue'
): AffiliateLink[] {
  return getAllAffiliateLinks({ activeOnly: true })
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, limit);
}

/**
 * Get clicks in date range
 */
export function getClicksInRange(
  startDate: Date,
  endDate: Date,
  linkId?: string
): AffiliateClick[] {
  return clickEvents.filter((c) => {
    const inRange = c.timestamp >= startDate && c.timestamp <= endDate;
    if (linkId) {
      return inRange && c.linkId === linkId;
    }
    return inRange;
  });
}

/**
 * Export affiliate data
 */
export function exportAffiliateData(): {
  links: AffiliateLink[];
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
} {
  const links = Array.from(affiliateLinks.values());

  return {
    links,
    totalClicks: links.reduce((sum, l) => sum + l.clicks, 0),
    totalConversions: links.reduce((sum, l) => sum + l.conversions, 0),
    totalRevenue: links.reduce((sum, l) => sum + l.revenue, 0),
  };
}

// Initialize with sample data for development
if (process.env.NODE_ENV === 'development') {
  initializeAffiliateLinks([
    {
      id: uuidv4(),
      slug: 'bluehost',
      originalUrl: 'https://bluehost.com',
      affiliateUrl: 'https://www.bluehost.com/track/yourid',
      provider: 'Bluehost',
      category: 'hosting',
      commissionRate: 65,
      description: 'Recommended web hosting for WordPress',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      clicks: 0,
      conversions: 0,
      revenue: 0,
    },
    {
      id: uuidv4(),
      slug: 'semrush',
      originalUrl: 'https://semrush.com',
      affiliateUrl: 'https://www.semrush.com/?ref=yourid',
      provider: 'SEMrush',
      category: 'seo-tools',
      commissionRate: 40,
      description: 'All-in-one SEO tool suite',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      clicks: 0,
      conversions: 0,
      revenue: 0,
    },
  ]);
}
