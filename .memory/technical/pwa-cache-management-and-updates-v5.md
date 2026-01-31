# Memory: technical/pwa-cache-management-and-updates-v5
Updated: 2026-01-31

Application updates are documented in the 'ChangelogPage' component using EST timestamps (e.g., '2026-01-30 at 11:55 AM EST') to help users verify if their preview is up-to-date. To resolve 404 errors or stale pages caused by PWA caching, the app router version in 'src/App.tsx' is incremented, forcing a service worker refresh and cache-bust.

## Important: Always Update Changelog & Memory
When making fixes or adding features, always:
1. Add entries to the `CHANGELOG` array in `src/pages/ChangelogPage.tsx`
2. Update relevant memory files in `.memory/` for future reference
3. Increment the router version comment in `src/App.tsx` if cache-related

## Cache Invalidation
The `useCacheManager` hook in `src/hooks/useCacheManager.tsx` provides cache clearing utilities. For login-based cache invalidation, use the `SIGNED_IN` event from Supabase auth (see `.memory/technical/cache-invalidation-patterns.md`).

## Hard Reset on Build Change (Preview + Custom Domain)
If users report the preview/custom domain is stuck on old UI even after publishing, the `UpdatePrompt` performs a one-time hard reset when `APP_BUILD_ID` changes (and the matching App router version comment is bumped):
- Unregisters existing service workers
- Clears all Cache Storage entries
- Reloads the page
This prevents an older service worker from continuing to serve stale HTML/JS bundles.

## iOS Installed App "Fresh Start" (Standalone PWA)
Some iOS installed PWAs can boot into an older service-worker-controlled shell until the first user interaction.
To prevent that, `UpdatePrompt` performs a one-time-per-session iOS fresh start (unregister SW + clear Cache Storage + cache-busting reload) when running in standalone mode.

## Changelog Timestamps
All changelog entries include EST timestamps (e.g., "2026-01-30 at 11:55 AM EST") to help users verify they're viewing the latest version.
