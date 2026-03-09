/**
 * Client-side auth rate limiting.
 * Prevents brute-force login attempts by tracking failed attempts per email.
 */

interface RateLimitEntry {
  attempts: number;
  firstAttempt: number;
  lockedUntil: number | null;
}

const attempts = new Map<string, RateLimitEntry>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 30 * 60 * 1000; // 30-minute lockout after max attempts

export function checkAuthRateLimit(email: string): {
  allowed: boolean;
  remainingAttempts: number;
  lockoutMinutes?: number;
} {
  const key = email.toLowerCase().trim();
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Check lockout
  if (entry.lockedUntil && now < entry.lockedUntil) {
    const lockoutMinutes = Math.ceil((entry.lockedUntil - now) / 60000);
    return { allowed: false, remainingAttempts: 0, lockoutMinutes };
  }

  // Reset if window expired
  if (now - entry.firstAttempt > WINDOW_MS) {
    attempts.delete(key);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  const remaining = MAX_ATTEMPTS - entry.attempts;
  return { allowed: remaining > 0, remainingAttempts: Math.max(0, remaining) };
}

export function recordAuthAttempt(email: string, success: boolean): void {
  if (success) {
    attempts.delete(email.toLowerCase().trim());
    return;
  }

  const key = email.toLowerCase().trim();
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry) {
    attempts.set(key, { attempts: 1, firstAttempt: now, lockedUntil: null });
    return;
  }

  // Reset if window expired
  if (now - entry.firstAttempt > WINDOW_MS) {
    attempts.set(key, { attempts: 1, firstAttempt: now, lockedUntil: null });
    return;
  }

  entry.attempts++;
  if (entry.attempts >= MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
  }
}
