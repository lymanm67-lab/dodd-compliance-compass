const PRESERVED_STORAGE_PREFIXES = [
  "sb-",
  "supabase",
  "auth",
  "gamePlanProgress",
  "gamePlanTaskDetails",
  "gamePlanComplete",
  "fdc_cache_enabled",
  "sustaining-agency-checklist",
  "sustaining-agency-assessment",
  "succession-planning-checklist",
  "lifecycle-streak",
  "lifecycle-last-activity",
];

export function isIOSDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function isStandalonePwa() {
  try {
    return window.matchMedia?.("(display-mode: standalone)")?.matches ?? false;
  } catch {
    return false;
  }
}

export function shouldRegisterServiceWorker() {
  return isStandalonePwa();
}

export async function clearBrowserCaches(options: { unregisterServiceWorkers?: boolean } = {}) {
  const { unregisterServiceWorkers = false } = options;

  if (unregisterServiceWorkers && "serviceWorker" in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  }

  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
  }
}

export function clearStoragePreservingKeys(keysToKeep = PRESERVED_STORAGE_PREFIXES) {
  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;

    const keep = keysToKeep.some((prefix) =>
      prefix.endsWith("-") ? key.startsWith(prefix) : key === prefix || key.startsWith(prefix)
    );

    if (!keep) keysToRemove.push(key);
  }

  keysToRemove.forEach((key) => localStorage.removeItem(key));
}

export async function invalidateBrowserState(options: { unregisterServiceWorkers?: boolean } = {}) {
  const { unregisterServiceWorkers = false } = options;

  await clearBrowserCaches({ unregisterServiceWorkers });
  clearStoragePreservingKeys();
  sessionStorage.clear();
}

export function navigateWithCacheBust(param = "__fresh") {
  const url = new URL(window.location.href);
  url.searchParams.set(param, Date.now().toString());
  window.location.replace(url.toString());
}