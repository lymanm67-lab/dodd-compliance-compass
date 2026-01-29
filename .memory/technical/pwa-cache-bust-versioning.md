# Memory: technical/pwa-cache-bust-versioning
Updated: 2026-01-29

When the live preview shows stale/old pages due to PWA service worker caching, increment the version comment at the top of `src/App.tsx` (e.g., `// App router v1.0.4 - cache bust`) to force a rebuild and invalidate the cached assets. This triggers service worker updates and ensures users see the latest code changes.
