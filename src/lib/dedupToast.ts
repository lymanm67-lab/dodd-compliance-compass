/**
 * Toast deduplication utility.
 * Prevents the same message from being shown multiple times within a cooldown window.
 */
import { toast as sonnerToast, ExternalToast } from "sonner";

const recentToasts = new Map<string, number>();
const COOLDOWN_MS = 3000; // Don't repeat same toast for 3 seconds

function dedup(message: string): boolean {
  const now = Date.now();
  const last = recentToasts.get(message);
  if (last && now - last < COOLDOWN_MS) return false;
  recentToasts.set(message, now);
  // Cleanup old entries periodically
  if (recentToasts.size > 50) {
    for (const [key, time] of recentToasts) {
      if (now - time > COOLDOWN_MS) recentToasts.delete(key);
    }
  }
  return true;
}

export const dedupToast = {
  success(message: string, opts?: ExternalToast) {
    if (dedup(message)) sonnerToast.success(message, opts);
  },
  error(message: string, opts?: ExternalToast) {
    if (dedup(message)) sonnerToast.error(message, opts);
  },
  info(message: string, opts?: ExternalToast) {
    if (dedup(message)) sonnerToast.info(message, opts);
  },
  warning(message: string, opts?: ExternalToast) {
    if (dedup(message)) sonnerToast.warning(message, opts);
  },
  message(message: string, opts?: ExternalToast) {
    if (dedup(message)) sonnerToast(message, opts);
  },
};
