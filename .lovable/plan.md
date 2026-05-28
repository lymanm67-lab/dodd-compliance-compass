## Goal
Surface `/agency/zions-caregivers` in both **Learn** and **Operations → Forms** sidebars, but only for users belonging to Zion's Caregivers. All other tenants see no change.

## Visibility gate
Add a single helper `useIsZionsAgency()` that returns true when any of these match (first one that exists wins):
- `profile.agency_id` / `agency_slug` === `zions-caregivers`
- `profile.provider_number` === `7720020`
- email domain matches a whitelist on `agencyProfile.ts` (fallback)
- Lovable preview/admin override via `localStorage.setItem('zions_demo','1')` for demos

Helper lives in `src/lib/zions/useIsZionsAgency.ts` so both sidebars and the Learn hub can call it.

## Sidebar changes
1. **LearnSidebar.tsx** — append a 5th item "Zion's Caregivers (Demo)" → `/agency/zions-caregivers`, rendered only if `useIsZionsAgency()` is true.
2. **OperationsSidebar.tsx** — under the existing Forms group, add "Zion's Forms" → `/agency/zions-caregivers`, same gate.

## Learn hub page
In `LearnHubPage.tsx`, conditionally show a "Zion's Caregivers Demo" card in the Cinematic Demos / Walkthroughs tab, same gate. No card for non-Zion's users.

## Out of scope
- No new tables, no RLS changes, no edits to the existing Zion's page/forms/edge function.
- No global nav restructure.

## Files touched (≤4)
- `src/lib/zions/useIsZionsAgency.ts` (new, ~25 lines)
- `src/components/layout/LearnSidebar.tsx`
- `src/components/layout/OperationsSidebar.tsx`
- `src/pages/LearnHubPage.tsx`

Scope: **Medium**. Ready to implement on approval.