/**
 * Google AdSense Integration Module
 * Handles ad slot configuration, lazy loading, and viewability tracking
 */

import { z } from 'zod';

// Ad slot configuration schema
export const AdSlotSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.tuple([z.number(), z.number()]),
  format: z.enum(['display', 'in-article', 'in-feed', 'multiplex']),
  position: z.enum(['header', 'sidebar', 'footer', 'in-content', 'sticky']),
  lazyLoad: z.boolean().default(true),
  viewabilityThreshold: z.number().min(0).max(1).default(0.5),
});

export type AdSlot = z.infer<typeof AdSlotSchema>;

// Ad viewability event schema
export const AdViewabilityEventSchema = z.object({
  slotId: z.string(),
  timestamp: z.date(),
  viewable: z.boolean(),
  viewablePercentage: z.number().min(0).max(100),
  viewportPosition: z.object({
    x: z.number(),
    y: z.number(),
  }),
  duration: z.number(), // milliseconds visible
});

export type AdViewabilityEvent = z.infer<typeof AdViewabilityEventSchema>;

// Default ad slots configuration
export const DEFAULT_AD_SLOTS: AdSlot[] = [
  {
    id: 'ad-header',
    name: 'Header Banner',
    size: [728, 90],
    format: 'display',
    position: 'header',
    lazyLoad: false,
    viewabilityThreshold: 0.5,
  },
  {
    id: 'ad-sidebar',
    name: 'Sidebar Rectangle',
    size: [300, 250],
    format: 'display',
    position: 'sidebar',
    lazyLoad: true,
    viewabilityThreshold: 0.3,
  },
  {
    id: 'ad-incontent',
    name: 'In-Content Native',
    size: [336, 280],
    format: 'in-article',
    position: 'in-content',
    lazyLoad: true,
    viewabilityThreshold: 0.5,
  },
  {
    id: 'ad-footer',
    name: 'Footer Banner',
    size: [728, 90],
    format: 'display',
    position: 'footer',
    lazyLoad: true,
    viewabilityThreshold: 0.3,
  },
];

// AdSense configuration
interface AdSenseConfig {
  clientId: string;
  slots: AdSlot[];
  enableLazyLoad: boolean;
  enableAutoAds: boolean;
}

let adsenseConfig: AdSenseConfig | null = null;
const viewabilityListeners = new Map<string, IntersectionObserver>();
const viewabilityEvents: AdViewabilityEvent[] = [];

/**
 * Initialize AdSense with configuration
 */
export function initializeAdSense(config: Omit<AdSenseConfig, 'slots'> & { slots?: AdSlot[] }): void {
  const clientId = config.clientId || process.env.ADSENSE_CLIENT_ID;
  if (!clientId) {
    throw new Error('AdSense client ID is required. Set ADSENSE_CLIENT_ID in environment variables.');
  }

  adsenseConfig = {
    clientId,
    slots: config.slots || DEFAULT_AD_SLOTS,
    enableLazyLoad: config.enableLazyLoad ?? true,
    enableAutoAds: config.enableAutoAds ?? false,
  };

  // Initialize lazy loading if enabled
  if (adsenseConfig.enableLazyLoad && typeof window !== 'undefined') {
    initializeLazyLoading();
  }

  // Load AdSense script
  loadAdSenseScript();
}

/**
 * Load AdSense script dynamically
 */
function loadAdSenseScript(): void {
  if (typeof window === 'undefined' || document.getElementById('adsense-script')) {
    return;
  }

  const script = document.createElement('script');
  script.id = 'adsense-script';
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseConfig?.clientId}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

/**
 * Initialize lazy loading for ad slots
 */
function initializeLazyLoading(): void {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const slotId = entry.target.getAttribute('data-ad-slot');
          if (slotId) {
            loadAdSlot(slotId);
            observer.unobserve(entry.target);
          }
        }
      });
    },
    { rootMargin: '100px' }
  );

  // Observe all ad containers
  document.querySelectorAll('[data-ad-slot]').forEach((el) => {
    observer.observe(el);
  });
}

/**
 * Load a specific ad slot
 */
function loadAdSlot(slotId: string): void {
  const container = document.querySelector(`[data-ad-slot="${slotId}"]`);
  if (!container) return;

  const slot = adsenseConfig?.slots.find((s) => s.id === slotId);
  if (!slot) return;

  // Create ad element
  const adElement = document.createElement('ins');
  adElement.className = 'adsbygoogle';
  adElement.style.display = 'block';
  adElement.setAttribute('data-ad-client', adsenseConfig?.clientId || '');
  adElement.setAttribute('data-ad-slot', slotId);
  adElement.setAttribute('data-ad-format', slot.format);
  adElement.setAttribute('data-full-width-responsive', 'true');

  container.appendChild(adElement);

  // Push to AdSense
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).adsbygoogle = (window as any).adsbygoogle || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).adsbygoogle.push({});

    // Start viewability tracking
    startViewabilityTracking(slotId, container);
  } catch (error) {
    console.error(`Failed to load ad slot ${slotId}:`, error);
  }
}

/**
 * Start tracking viewability for an ad slot
 */
function startViewabilityTracking(slotId: string, element: Element): void {
  const slot = adsenseConfig?.slots.find((s) => s.id === slotId);
  if (!slot) return;

  let visibleStartTime: number | null = null;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const now = Date.now();
        const viewablePercentage = entry.intersectionRatio * 100;

        if (entry.isIntersecting && !visibleStartTime) {
          visibleStartTime = now;
        } else if (!entry.isIntersecting && visibleStartTime) {
          const duration = now - visibleStartTime;

          const event: AdViewabilityEvent = {
            slotId,
            timestamp: new Date(),
            viewable: viewablePercentage >= slot.viewabilityThreshold * 100,
            viewablePercentage,
            viewportPosition: { x: entry.boundingClientRect.x, y: entry.boundingClientRect.y },
            duration,
          };

          viewabilityEvents.push(event);
          visibleStartTime = null;

          // Log viewability event
          logViewabilityEvent(event);
        }
      });
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] }
  );

  observer.observe(element);
  viewabilityListeners.set(slotId, observer);
}

/**
 * Log viewability event to analytics
 */
function logViewabilityEvent(event: AdViewabilityEvent): void {
  // Send to analytics
  if (typeof window !== 'undefined' && (window as unknown as { gtag?: unknown }).gtag) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).gtag('event', 'ad_viewability', {
      ad_slot: event.slotId,
      viewable: event.viewable,
      viewable_percentage: event.viewablePercentage,
      duration: event.duration,
    });
  }

  // Store locally for batch sending
  if (viewabilityEvents.length >= 10) {
    flushViewabilityEvents();
  }
}

/**
 * Flush viewability events to server
 */
export async function flushViewabilityEvents(): Promise<void> {
  if (viewabilityEvents.length === 0) return;

  const events = [...viewabilityEvents];
  viewabilityEvents.length = 0;

  try {
    await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'ad_viewability',
        events,
      }),
    });
  } catch (error) {
    console.error('Failed to flush viewability events:', error);
    // Restore events on failure
    viewabilityEvents.unshift(...events);
  }
}

/**
 * Get ad slot by ID
 */
export function getAdSlot(slotId: string): AdSlot | undefined {
  return adsenseConfig?.slots.find((s) => s.id === slotId);
}

/**
 * Get all ad slots
 */
export function getAllAdSlots(): AdSlot[] {
  return adsenseConfig?.slots || DEFAULT_AD_SLOTS;
}

/**
 * Cleanup ad slot and stop tracking
 */
export function cleanupAdSlot(slotId: string): void {
  const observer = viewabilityListeners.get(slotId);
  if (observer) {
    observer.disconnect();
    viewabilityListeners.delete(slotId);
  }
}

/**
 * Get viewability metrics for a slot
 */
export function getViewabilityMetrics(slotId: string): {
  totalEvents: number;
  viewableEvents: number;
  avgViewablePercentage: number;
  totalDuration: number;
} {
  const events = viewabilityEvents.filter((e) => e.slotId === slotId);

  return {
    totalEvents: events.length,
    viewableEvents: events.filter((e) => e.viewable).length,
    avgViewablePercentage:
      events.length > 0 ? events.reduce((sum, e) => sum + e.viewablePercentage, 0) / events.length : 0,
    totalDuration: events.reduce((sum, e) => sum + e.duration, 0),
  };
}

/**
 * Generate AdSense ad code for SSR
 */
export function generateAdSenseCode(slot: AdSlot): string {
  return `
    <ins class="adsbygoogle"
         style="display:block"
         data-ad-client="${adsenseConfig?.clientId || process.env.ADSENSE_CLIENT_ID}"
         data-ad-slot="${slot.id}"
         data-ad-format="${slot.format}"
         data-full-width-responsive="true"></ins>
    <script>
         (adsbygoogle = window.adsbygoogle || []).push({});
    </script>
  `;
}
