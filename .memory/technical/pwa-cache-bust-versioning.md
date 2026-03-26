# Memory: technical/pwa-cache-bust-versioning
Updated: 2026-03-26

Cache busting is now **automatic**. The Vite `define` option in `vite.config.ts` injects a unique `__APP_BUILD_ID__` (based on `Date.now()`) into every build. `UpdatePrompt.tsx` reads this constant and triggers a hard reset (unregister SW + clear Cache Storage + reload) whenever the build ID changes.

No manual version bumping is needed. Every new build automatically invalidates stale service workers and cached assets.

The `// App router v…` comment in `src/App.tsx` is kept for readability but is no longer the mechanism for cache invalidation.
