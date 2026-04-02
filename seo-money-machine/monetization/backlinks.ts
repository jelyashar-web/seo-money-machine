/**
 * Backlink Marketplace Module
 * Manages backlink purchase flow, validation, and admin approval
 */

import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

// Backlink listing schema
export const BacklinkListingSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  domain: z.string(),
  domainAuthority: z.number().min(0).max(100),
  pageAuthority: z.number().min(0).max(100),
  trustFlow: z.number().min(0).max(100),
  citationFlow: z.number().min(0).max(100),
  referringDomains: z.number().int().min(0),
  price: z.number().min(50).max(500),
  category: z.enum(['technology', 'business', 'health', 'finance', 'lifestyle', 'news', 'general']),
  language: z.string().default('he'),
  isDoFollow: z.boolean().default(true),
  placementType: z.enum(['homepage', 'inner-page', 'sidebar', 'footer', 'contextual']),
  description: z.string().max(500),
  requirements: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected', 'sold', 'expired']),
  sellerId: z.string().uuid(),
  sellerName: z.string(),
  sellerRating: z.number().min(0).max(5).default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
  expiresAt: z.date(),
  approvedAt: z.date().optional(),
  approvedBy: z.string().optional(),
});

export type BacklinkListing = z.infer<typeof BacklinkListingSchema>;

// Purchase order schema
export const BacklinkOrderSchema = z.object({
  id: z.string().uuid(),
  listingId: z.string().uuid(),
  buyerId: z.string().uuid(),
  buyerEmail: z.string().email(),
  targetUrl: z.string().url(),
  anchorText: z.string().min(1).max(100),
  surroundingText: z.string().max(500).optional(),
  price: z.number(),
  status: z.enum(['pending_payment', 'paid', 'in_progress', 'completed', 'cancelled', 'refunded']),
  paymentMethod: z.enum(['credit_card', 'paypal', 'crypto', 'bank_transfer']).optional(),
  paymentId: z.string().optional(),
  createdAt: z.date(),
  paidAt: z.date().optional(),
  completedAt: z.date().optional(),
  sellerPaidAt: z.date().optional(),
  adminNotes: z.string().optional(),
});

export type BacklinkOrder = z.infer<typeof BacklinkOrderSchema>;

// Validation result schema
export const ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  metrics: z.object({
    domainAuthority: z.number(),
    pageAuthority: z.number(),
    isIndexed: z.boolean(),
    hasNoFollow: z.boolean(),
    spamScore: z.number(),
  }),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;

// In-memory storage (replace with database in production)
const listings = new Map<string, BacklinkListing>();
const orders = new Map<string, BacklinkOrder>();

// Admin settings
const ADMIN_SETTINGS = {
  minPrice: 50,
  maxPrice: 500,
  approvalRequired: true,
  commissionRate: 15, // Platform takes 15%
};

/**
 * Validate a URL for backlink quality
 */
export async function validateBacklinkUrl(url: string): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    const urlObj = new URL(url);

    // Basic validation
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      errors.push('URL must use HTTP or HTTPS protocol');
    }

    // Simulate fetching metrics (in production, use Moz API, Ahrefs API, etc.)
    const mockMetrics = await fetchUrlMetrics(url);

    if (mockMetrics.spamScore > 30) {
      errors.push('Domain has high spam score (>30)');
    }

    if (mockMetrics.domainAuthority < 20) {
      warnings.push('Low domain authority (<20)');
    }

    if (!mockMetrics.isIndexed) {
      errors.push('URL is not indexed by search engines');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      metrics: mockMetrics,
    };
  } catch (error) {
    return {
      valid: false,
      errors: ['Invalid URL format'],
      warnings: [],
      metrics: {
        domainAuthority: 0,
        pageAuthority: 0,
        isIndexed: false,
        hasNoFollow: false,
        spamScore: 100,
      },
    };
  }
}

/**
 * Mock function to fetch URL metrics (replace with real API calls)
 */
async function fetchUrlMetrics(url: string): Promise<ValidationResult['metrics']> {
  // In production, integrate with Moz, Ahrefs, Majestic, etc.
  // This is a simulated response
  const domain = new URL(url).hostname;
  const hash = domain.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return {
    domainAuthority: (hash % 60) + 20, // 20-80
    pageAuthority: (hash % 50) + 15, // 15-65
    isIndexed: hash % 10 !== 0, // 90% indexed
    hasNoFollow: hash % 5 === 0, // 20% have nofollow
    spamScore: hash % 40, // 0-40
  };
}

/**
 * Create a new backlink listing
 */
export async function createBacklinkListing(
  data: Omit<BacklinkListing, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'approvedAt' | 'approvedBy' | 'domain'>
): Promise<{ listing: BacklinkListing; validation: ValidationResult }> {
  // Validate the URL first
  const validation = await validateBacklinkUrl(data.url);

  if (!validation.valid) {
    throw new Error(`URL validation failed: ${validation.errors.join(', ')}`);
  }

  const now = new Date();
  const listing: BacklinkListing = {
    id: uuidv4(),
    ...data,
    domain: new URL(data.url).hostname,
    domainAuthority: validation.metrics.domainAuthority,
    pageAuthority: validation.metrics.pageAuthority,
    status: ADMIN_SETTINGS.approvalRequired ? 'pending' : 'approved',
    createdAt: now,
    updatedAt: now,
    expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days
  };

  // Validate
  BacklinkListingSchema.parse(listing);

  listings.set(listing.id, listing);

  return { listing, validation };
}

/**
 * Get backlink listing by ID
 */
export function getBacklinkListingById(id: string): BacklinkListing | undefined {
  return listings.get(id);
}

/**
 * Get all backlink listings
 */
export function getAllBacklinkListings(options?: {
  status?: BacklinkListing['status'];
  category?: string;
  minDA?: number;
  maxPrice?: number;
  sellerId?: string;
}): BacklinkListing[] {
  let result = Array.from(listings.values());

  if (options?.status) {
    result = result.filter((l) => l.status === options.status);
  }

  if (options?.category) {
    result = result.filter((l) => l.category === options.category);
  }

  if (options?.minDA) {
    result = result.filter((l) => l.domainAuthority >= options.minDA!);
  }

  if (options?.maxPrice) {
    result = result.filter((l) => l.price <= options.maxPrice!);
  }

  if (options?.sellerId) {
    result = result.filter((l) => l.sellerId === options.sellerId);
  }

  return result.sort((a, b) => b.domainAuthority - a.domainAuthority);
}

/**
 * Get available (approved and not sold) listings
 */
export function getAvailableListings(): BacklinkListing[] {
  return getAllBacklinkListings({ status: 'approved' }).filter((l) => {
    // Check if not already sold
    const sold = Array.from(orders.values()).some(
      (o) => o.listingId === l.id && !['cancelled', 'refunded'].includes(o.status)
    );
    return !sold && l.expiresAt > new Date();
  });
}

/**
 * Approve a backlink listing (admin only)
 */
export function approveBacklinkListing(
  listingId: string,
  adminId: string
): BacklinkListing | undefined {
  const listing = listings.get(listingId);
  if (!listing) return undefined;

  if (listing.status !== 'pending') {
    throw new Error('Listing is not in pending status');
  }

  const updated: BacklinkListing = {
    ...listing,
    status: 'approved',
    approvedAt: new Date(),
    approvedBy: adminId,
    updatedAt: new Date(),
  };

  listings.set(listingId, updated);
  return updated;
}

/**
 * Reject a backlink listing (admin only)
 */
export function rejectBacklinkListing(
  listingId: string,
  adminId: string,
  reason?: string
): BacklinkListing | undefined {
  const listing = listings.get(listingId);
  if (!listing) return undefined;

  const updated: BacklinkListing = {
    ...listing,
    status: 'rejected',
    approvedBy: adminId,
    updatedAt: new Date(),
    description: reason ? `${listing.description} [REJECTED: ${reason}]` : listing.description,
  };

  listings.set(listingId, updated);
  return updated;
}

/**
 * Update a backlink listing
 */
export function updateBacklinkListing(
  listingId: string,
  updates: Partial<Omit<BacklinkListing, 'id' | 'createdAt'>>
): BacklinkListing | undefined {
  const listing = listings.get(listingId);
  if (!listing) return undefined;

  const updated: BacklinkListing = {
    ...listing,
    ...updates,
    updatedAt: new Date(),
  };

  listings.set(listingId, updated);
  return updated;
}

/**
 * Delete a backlink listing
 */
export function deleteBacklinkListing(listingId: string): boolean {
  const listing = listings.get(listingId);
  if (!listing) return false;

  // Don't delete if there are active orders
  const activeOrders = Array.from(orders.values()).filter(
    (o) => o.listingId === listingId && ['pending_payment', 'paid', 'in_progress'].includes(o.status)
  );

  if (activeOrders.length > 0) {
    throw new Error('Cannot delete listing with active orders');
  }

  return listings.delete(listingId);
}

/**
 * Create a purchase order
 */
export function createBacklinkOrder(
  data: Omit<BacklinkOrder, 'id' | 'status' | 'createdAt' | 'paidAt' | 'completedAt' | 'sellerPaidAt'>
): BacklinkOrder {
  const listing = listings.get(data.listingId);
  if (!listing) {
    throw new Error('Listing not found');
  }

  if (listing.status !== 'approved') {
    throw new Error('Listing is not available for purchase');
  }

  const order: BacklinkOrder = {
    id: uuidv4(),
    ...data,
    price: listing.price,
    status: 'pending_payment',
    createdAt: new Date(),
  };

  BacklinkOrderSchema.parse(order);
  orders.set(order.id, order);

  return order;
}

/**
 * Process payment for an order
 */
export function processOrderPayment(
  orderId: string,
  paymentMethod: BacklinkOrder['paymentMethod'],
  paymentId: string
): BacklinkOrder | undefined {
  const order = orders.get(orderId);
  if (!order) return undefined;

  if (order.status !== 'pending_payment') {
    throw new Error('Order is not awaiting payment');
  }

  const updated: BacklinkOrder = {
    ...order,
    status: 'paid',
    paymentMethod,
    paymentId,
    paidAt: new Date(),
  };

  orders.set(orderId, updated);
  return updated;
}

/**
 * Complete an order (backlink placed)
 */
export function completeBacklinkOrder(orderId: string): BacklinkOrder | undefined {
  const order = orders.get(orderId);
  if (!order) return undefined;

  if (order.status !== 'in_progress') {
    throw new Error('Order must be in progress to complete');
  }

  const updated: BacklinkOrder = {
    ...order,
    status: 'completed',
    completedAt: new Date(),
  };

  orders.set(orderId, updated);

  // Mark listing as sold
  const listing = listings.get(order.listingId);
  if (listing) {
    listings.set(listing.id, { ...listing, status: 'sold', updatedAt: new Date() });
  }

  return updated;
}

/**
 * Get orders for a buyer
 */
export function getBuyerOrders(buyerId: string): BacklinkOrder[] {
  return Array.from(orders.values())
    .filter((o) => o.buyerId === buyerId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Get orders for a seller's listings
 */
export function getSellerOrders(sellerId: string): BacklinkOrder[] {
  const sellerListings = Array.from(listings.values())
    .filter((l) => l.sellerId === sellerId)
    .map((l) => l.id);

  return Array.from(orders.values())
    .filter((o) => sellerListings.includes(o.listingId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Get marketplace statistics
 */
export function getMarketplaceStats(): {
  totalListings: number;
  availableListings: number;
  pendingApproval: number;
  totalOrders: number;
  totalRevenue: number;
  averagePrice: number;
} {
  const allListings = Array.from(listings.values());
  const allOrders = Array.from(orders.values());

  return {
    totalListings: allListings.length,
    availableListings: getAvailableListings().length,
    pendingApproval: allListings.filter((l) => l.status === 'pending').length,
    totalOrders: allOrders.length,
    totalRevenue: allOrders.reduce((sum, o) => sum + o.price, 0),
    averagePrice:
      allListings.length > 0
        ? allListings.reduce((sum, l) => sum + l.price, 0) / allListings.length
        : 0,
  };
}

// Initialize with sample data
if (process.env.NODE_ENV === 'development') {
  const sampleListings: Omit<BacklinkListing, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'approvedAt' | 'approvedBy' | 'domain'>[] =
    [
      {
        url: 'https://example-tech.com/blog/guest-post',
        domainAuthority: 45,
        pageAuthority: 38,
        trustFlow: 35,
        citationFlow: 42,
        referringDomains: 1200,
        price: 150,
        category: 'technology',
        isDoFollow: true,
        placementType: 'contextual',
        description: 'High-quality tech blog with strong DA',
        requirements: 'Minimum 800 words, original content',
        sellerId: 'seller-1',
        sellerName: 'TechLink Pro',
        sellerRating: 4.8,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      {
        url: 'https://business-news.co.il/articles',
        domainAuthority: 52,
        pageAuthority: 45,
        trustFlow: 48,
        citationFlow: 50,
        referringDomains: 2500,
        price: 280,
        category: 'business',
        isDoFollow: true,
        placementType: 'inner-page',
        description: 'Leading Israeli business news site',
        sellerId: 'seller-2',
        sellerName: 'LinkMaster Israel',
        sellerRating: 4.9,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    ];

  sampleListings.forEach((data) => {
    const now = new Date();
    const listing: BacklinkListing = {
      id: uuidv4(),
      ...data,
      domain: new URL(data.url).hostname,
      status: 'approved',
      createdAt: now,
      updatedAt: now,
      approvedAt: now,
      approvedBy: 'admin-system',
    };
    listings.set(listing.id, listing);
  });
}
