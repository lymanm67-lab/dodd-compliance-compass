## Goal

Replace the confusing two-layer "default tier card + separate all-plans grid" with **one unified comparison grid** that always shows all 4 tiers side-by-side, each with two prices: app-only vs app + year-long coaching. Free 3-Day Intensive onboarding included in every cell.

## Layout

```text
                       [Take 30-sec survey to get a recommendation →]

┌──────────────┬──────────────┬──────────────┬──────────────┐
│   Starter    │ Professional │    Agency    │  Enterprise  │  ← tier headers
│  <4 clients  │ 5–15 clients │ 15–30 clients│  30+ clients │
├──────────────┼──────────────┼──────────────┼──────────────┤
│  App only    │  App only    │  App only    │  App only    │
│  $1,788/yr   │  $5,388/yr   │  $7,788/yr   │   Custom     │
│  + free 3-Day│  + free 3-Day│  + free 3-Day│              │
│  [Start app] │  [Start app] │  [Start app] │  [Talk sales]│
├──────────────┼──────────────┼──────────────┼──────────────┤
│ App + Year   │ App + Year   │ App + Year   │ App + Year   │
│ of Coaching  │ of Coaching  │ of Coaching  │ of Coaching  │
│  $11,148/yr  │  $20,988/yr  │  $31,188/yr  │   Custom     │
│ Save ~$X     │ Save ~$X     │ Save ~$X     │              │
│ [Reserve]    │ [Reserve]    │ [Reserve]    │  [Talk sales]│
└──────────────┴──────────────┴──────────────┴──────────────┘
```

When the user completes the survey, the recommended tier column gets a "Recommended for you" badge and primary border; nothing else changes.

## Implementation

1. **New component** `src/components/pricing/PlanComparisonGrid.tsx`
   - Props: `recommendedTier?: TierKey` (optional highlight)
   - Renders 4 tier columns using `SUBSCRIPTION_TIERS` + `COACHING_MONTHLY` from `recommenderLogic.ts`
   - Each column = card with header (name, client band), then two stacked price blocks (app-only, app+coaching), each with its own CTA
   - "Free 3-Day Intensive included" note in every cell
   - Coaching block shows bundle savings line
   - Enterprise column shows "Custom" + "Talk to sales" → `/consultation`
   - App-only CTA → existing `createCheckout(priceId)` flow
   - Coaching CTA → `/consultation?tier={tier}&coaching=1`

2. **Update** `src/pages/PricingPage.tsx`
   - Remove the default-Professional `RecommendedTierCard` fallback (the confusing one)
   - Remove the separate "show all plans" toggle + `PricingSection` block
   - Page flow becomes: Survey → (on complete OR skip) → `PlanComparisonGrid` with optional `recommendedTier`
   - Add a small "Retake survey" link above the grid when survey was completed
   - Keep collapsible details, FAQ, contact sections as-is

3. **Delete / archive** `RecommendedTierCard.tsx` (no longer used)
   - Or keep as fallback for `/consultation` — verify no other importers first

4. **Pricing math** (reuse `recommenderLogic.ts` helpers)
   - `annualApp = quarterlyPrice × 4`
   - `annualCoaching = COACHING_MONTHLY[tier] × 12`
   - `bundleSavings = round(annualCoaching × 0.10)` (10% bundle credit)
   - Onboarding always shown as "FREE" — no toggle needed since it's always free

## Out of scope

- No billing-period toggle (quarterly vs annual) — annual all-in for simplicity
- No changes to Stripe price IDs or checkout flow
- No changes to survey questions or logic

## Files touched

- **Create:** `src/components/pricing/PlanComparisonGrid.tsx`
- **Edit:** `src/pages/PricingPage.tsx`
- **Delete:** `src/components/pricing/RecommendedTierCard.tsx` (after verifying no other imports)
