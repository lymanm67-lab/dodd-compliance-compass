---
name: Pricing Page Survey-First Flow
description: /pricing leads with a 4-question recommender that maps answers to one tier and shows base price (App + onboarding) vs bundle (App + year coaching + onboarding) stacked
type: feature
---

## /pricing flow (post-redesign)

1. **PricingRecommenderSurvey** (`src/components/pricing/PricingRecommenderSurvey.tsx`) — 4-step stepper:
   - Q1 clients (lt5/b5_15/b15_50/b50_100/gt100) → tier mapping
   - Q2 journey (pre_cert/just_cert/established/multi_site)
   - Q3 urgency (lt30/30_90/gt90/none) → default onboarding (lt30 = 3-Day Intensive)
   - Q4 coaching (yes/maybe/no) → bundle-first vs base-first
2. **RecommendedTierCard** (`src/components/pricing/RecommendedTierCard.tsx`) — stacked display:
   - Base = App + Onboarding (annual)
   - Bundle = App + 12 × coaching monthly + Onboarding (highlighted "Best Value" when survey says so)
   - 3-Day Intensive is FREE for Agency + Enterprise (struck-through in UI)
   - Onboarding toggle: 3-Hour Express $500 / 3-Day Intensive $2,500
   - "Reserve coaching" CTA → `/consultation?tier=X&coaching=1`
   - "Start trial" CTA → `createCheckout(tierConfig.priceId, false)`
3. Pure logic in `src/lib/pricing/recommenderLogic.ts` — no DB, no state outside PricingPage.

## Removed from /pricing
ConsultationValueComparison, ComparisonSection, CompetitiveComparison, BundleComparison, VendorPartnersCallout, TeamAccessComparison (components still exist in repo, just unimported).

## Kept (collapsed)
PricingCalculator (ROI), CoachingTiersSection, FeatureComparisonTable, CountyBoardsComparisonTable — all wrapped in CollapsiblePageSection.

## Data sources
- Tier prices: `SUBSCRIPTION_TIERS` in `src/hooks/useSubscription.tsx`
- Coaching monthly prices: hard-coded in `recommenderLogic.ts` `COACHING_MONTHLY` (must match `src/config/coachingTiers.ts`)
- Enterprise shows "Custom" instead of dollar totals.
