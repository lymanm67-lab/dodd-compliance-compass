/**
 * Lightweight CTA click tracking
 * - Logs to console
 * - Counts in localStorage
 * - Dispatches window event for external listeners
 * 
 * Swap the body for a Supabase insert later without changing call-sites.
 */

const STORAGE_KEY = 'cta_clicks_v1';

export interface CTAClickEvent {
  ctaId: string;
  source: string;
  timestamp: string;
  path: string;
  metadata?: Record<string, string>;
}

/**
 * Log a CTA click. Call this from any CTA onClick handler.
 */
export function logCTAClick(ctaId: string, metadata?: Record<string, string>): void {
  const event: CTAClickEvent = {
    ctaId,
    source: metadata?.source ?? 'unknown',
    timestamp: new Date().toISOString(),
    path: window.location.pathname + window.location.search,
    metadata,
  };

  // 1. Console log for debugging
  // eslint-disable-next-line no-console
  console.log('[CTA Click]', event);

  // 2. localStorage counter (survives session, zero backend cost)
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const counts: Record<string, number> = stored ? JSON.parse(stored) : {};
    counts[ctaId] = (counts[ctaId] || 0) + 1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Ignore localStorage errors (private mode, etc.)
  }

  // 3. Window event hook (allows external analytics to subscribe without modifying this file)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cta-click', { detail: event }));
  }
}

/**
 * Get current click counts from localStorage.
 */
export function getCTAClickCounts(): Record<string, number> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Reset counts (useful for testing).
 */
export function resetCTAClickCounts(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
