# Memory: technical/cache-invalidation-patterns
Updated: 2026-01-30

## Cache Invalidation on Login

When implementing automatic cache invalidation after login, avoid detecting login by comparing previous/current user IDs with a ref—this causes infinite refresh loops because the ref resets on every page load.

**Correct approach:**
1. Use Supabase's `onAuthStateChange` event type (`event === "SIGNED_IN"`)
2. Track initialization state with a `hasInitializedRef`
3. Only trigger cache clear when `SIGNED_IN` fires AND the app has already initialized
4. Use dynamic import to avoid circular dependencies: `import("./useCacheManager")`

**Incorrect approach (causes infinite loop):**
```typescript
// BAD: This triggers on every page load
const previousUserId = previousUserIdRef.current;
const isLogin = !previousUserId && newUserId;
if (isLogin) window.location.replace("/"); // Infinite loop!
```

**Correct approach:**
```typescript
// GOOD: Only triggers on actual login events after init
if (event === "SIGNED_IN" && hasInitializedRef.current) {
  invalidateAppCache();
}
```

## Idle Refresh Considerations

Aggressive idle refresh (with `softRefresh()`) can cause flickering if:
- The visibility change handler fires too frequently
- SessionStorage is cleared, resetting app state on every refresh

For idle refresh, prefer triggering only when returning to a hidden tab after extended inactivity, not during normal browsing.
