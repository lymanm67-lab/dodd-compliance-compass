/**
 * In-memory rate limiter for Supabase Edge Functions
 * Uses a sliding window approach with configurable limits
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  maxRequests: number;      // Maximum requests allowed
  windowMs: number;         // Time window in milliseconds
  keyPrefix?: string;       // Optional prefix for rate limit keys
}

// In-memory store (note: each edge function instance has its own store)
// For production, consider using Redis or Supabase for distributed rate limiting
const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up old entries periodically
const cleanupInterval = 60000; // 1 minute
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < cleanupInterval) return;
  
  lastCleanup = now;
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Check if a request should be rate limited
 * @param identifier - Unique identifier for the client (IP, user ID, API key, etc.)
 * @param config - Rate limit configuration
 * @returns Object with limited status and headers
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): { 
  limited: boolean; 
  remaining: number; 
  resetAt: number;
  headers: Record<string, string>;
} {
  cleanup();
  
  const now = Date.now();
  const key = config.keyPrefix ? `${config.keyPrefix}:${identifier}` : identifier;
  const entry = rateLimitStore.get(key);

  // If no entry or window expired, create new entry
  if (!entry || entry.resetAt < now) {
    const resetAt = now + config.windowMs;
    rateLimitStore.set(key, { count: 1, resetAt });
    
    return {
      limited: false,
      remaining: config.maxRequests - 1,
      resetAt,
      headers: getRateLimitHeaders(config.maxRequests, config.maxRequests - 1, resetAt),
    };
  }

  // Increment count
  entry.count += 1;
  const limited = entry.count > config.maxRequests;
  const remaining = Math.max(0, config.maxRequests - entry.count);

  return {
    limited,
    remaining,
    resetAt: entry.resetAt,
    headers: getRateLimitHeaders(config.maxRequests, remaining, entry.resetAt),
  };
}

/**
 * Get rate limit headers for the response
 */
function getRateLimitHeaders(
  limit: number, 
  remaining: number, 
  resetAt: number
): Record<string, string> {
  return {
    "X-RateLimit-Limit": limit.toString(),
    "X-RateLimit-Remaining": remaining.toString(),
    "X-RateLimit-Reset": Math.ceil(resetAt / 1000).toString(),
    "Retry-After": Math.ceil((resetAt - Date.now()) / 1000).toString(),
  };
}

/**
 * Create a rate-limited response
 */
export function rateLimitedResponse(
  headers: Record<string, string>,
  corsHeaders: Record<string, string> = {}
): Response {
  return new Response(
    JSON.stringify({
      error: "Too many requests",
      message: "Rate limit exceeded. Please try again later.",
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        ...headers,
        ...corsHeaders,
      },
    }
  );
}

/**
 * Get client identifier from request (IP address or user ID)
 */
export function getClientIdentifier(req: Request, userId?: string): string {
  // Prefer user ID if available
  if (userId) return `user:${userId}`;
  
  // Fall back to IP address
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  
  return cfConnectingIp || realIp || forwardedFor?.split(",")[0]?.trim() || "unknown";
}

/**
 * Default rate limit configurations for different use cases
 */
export const RateLimitPresets = {
  // General API endpoints: 100 requests per minute
  standard: {
    maxRequests: 100,
    windowMs: 60000, // 1 minute
  },
  
  // Authentication endpoints: 10 attempts per 15 minutes
  auth: {
    maxRequests: 10,
    windowMs: 900000, // 15 minutes
  },
  
  // AI/expensive operations: 20 requests per minute
  ai: {
    maxRequests: 20,
    windowMs: 60000, // 1 minute
  },
  
  // Webhook endpoints: 200 requests per minute
  webhook: {
    maxRequests: 200,
    windowMs: 60000, // 1 minute
  },
  
  // Email sending: 5 emails per minute
  email: {
    maxRequests: 5,
    windowMs: 60000, // 1 minute
  },
  
  // Heavy operations (exports, reports): 5 per hour
  heavy: {
    maxRequests: 5,
    windowMs: 3600000, // 1 hour
  },
} as const;
