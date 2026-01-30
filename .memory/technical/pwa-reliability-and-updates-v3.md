# Memory: technical/pwa-reliability-and-updates-v3
Updated: 2026-01-30

To prevent data loss during manual cache clearing or PWA updates, the 'AdminCacheToggle' implements a whitelist strategy that preserves critical progress keys including 'gamePlanProgress', 'gamePlanTaskDetails', 'gamePlanComplete', and auth-related tokens. This is supplemented by versioned router comments in 'src/App.tsx' (e.g., // App router v1.1.1) to force service worker refreshes and resolve stale page issues (especially after login) while maintaining user progress state.

## Cache Bust Process
When the live preview shows old pages or data after login:
1. Increment the version comment at the top of `src/App.tsx` (e.g., `// App router v1.1.1 - cache bust`)
2. This triggers a rebuild and invalidates cached assets
3. Service worker updates automatically via `skipWaiting` and `clientsClaim` in vite.config.ts

## Changelog Timestamps
All changelog entries include EST timestamps (e.g., "2026-01-30 at 7:25 AM EST") to help users verify they're viewing the latest version.
