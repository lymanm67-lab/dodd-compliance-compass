## Goal

Rewrite `/pricing` so a first-time visitor lands on **one clear question flow → one recommended tier → two clear prices**, instead of the current 14-section scroll.

## New page flow (top to bottom)

```text
1. Hero (compact)                  one-line value prop + trust badge
2. PricingRecommenderSurvey        4-question stepper (blocks pricing cards)
3. RecommendedTierCard             animates in after Q4 — shows the 2 price modes
4. "See all plans" disclosure      reveals the existing PricingSection grid
5. ROI Calculator (collapsed)      keep, but collapsed by default
6. Coaching Tiers (collapsed)      keep, but collapsed
7. Founding Member Bonuses         keep
8. Feature Comparison + County Boards (already collapsed) — keep
9. FAQ                             keep
10. Contact                        keep

REMOVED: ConsultationValueComparison, ComparisonSection, CompetitiveComparison,
         BundleComparison, VendorPartnersCallout, TeamAccessComparison
         (their value is rolled into the survey result + collapsed sections)
```

## The survey (4 questions, one screen, stepper)

1. **How many clients do you serve?** — `<5` / `5–15` / `15–50` / `50–100` / `100+`
2. **Where are you in your DODD journey?** — Pre-cert / Just certified / Established / Multi-site
3. **How urgent is your next audit / site visit?** — `<30 days` / `30–90 days` / `>90 days` / Not scheduled
4. **Do you want hands-on coaching?** — Yes, definitely / Maybe / No, app only

Single-page card with a progress bar; each answer auto-advances. "Skip — show me all plans" link below for power users.

## Recommendation logic

- **Tier** comes from Q1 only: <5→Starter, 5–15→Growth, 15–50→Professional, 50–100→Agency, 100+→Enterprise.
- **Bundle vs base default** comes from Q2/Q4: Pre-cert OR Q4=Yes → default to Bundle view. Q4=No → default to Base view. Otherwise default to Bundle.
- **Onboarding default** comes from Q3: `<30 days` → 3-Day Intensive highlighted; everything else → 3-Hour Express highlighted. (Agency/Enterprise always show 3-Day as FREE.)
- **Urgency badge** on the result card if Q3 = `<30 days` (e.g., "Audit-ready in 14 days").

## Recommended-tier card (the answer to "what should I pay?")

Chosen display: **Stacked — Base price shown small on top, Bundle highlighted below as the recommended path.** Reasons: clearest visual hierarchy, matches your "show base AND bundle" ask, doesn't force the user to interact with a toggle to see both numbers, and the bundle gets visual primacy without hiding the base.

Card structure:

```text
┌──────────────────────────────────────────────────────┐
│  RECOMMENDED FOR YOU                  [urgency tag]  │
│  Professional · 15–50 clients                        │
│                                                      │
│  ── Base option ─────────────────────────────────    │
│  App + 3-Day Onboarding                              │
│  $1,047 / qtr  +  $2,500 one-time                    │
│  = $6,688 / year all-in                              │
│  [Start 15-day trial]                                │
│                                                      │
│  ━━ BEST VALUE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    │
│  App + Year of Coaching + 3-Day Onboarding          │
│  $22,288 / year all-in                               │
│   • $4,188  app                                      │
│   • $15,600 coaching (12 × $1,300)                   │
│   • $2,500  onboarding                               │
│  Bundle credit: ~$1,560                              │
│  [Reserve coaching]                                  │
│                                                      │
│  Not the right fit? [See all plans]                  │
└──────────────────────────────────────────────────────┘
```

Agency/Enterprise: the $2,500 onboarding line shows as struck-through "FREE".

## Files

**New**
- `src/components/pricing/PricingRecommenderSurvey.tsx` — 4-step stepper, framer-motion, writes result to component state
- `src/components/pricing/RecommendedTierCard.tsx` — stacked base/bundle display
- `src/lib/pricing/recommenderLogic.ts` — pure function `recommend(answers) → { tier, defaultOnboarding, showBundleFirst, urgencyBadge }`

**Edited**
- `src/pages/PricingPage.tsx` — full restructure; remove imports for the 6 deleted sections; wrap PricingSection in a disclosure
- `mem://features/pricing/strategy-and-offers` — append the new survey-first flow

**Deleted (imports removed from PricingPage, components left in repo in case reused)**
- Imports of `ConsultationValueComparison`, `ComparisonSection`, `CompetitiveComparison`, `BundleComparison`, `VendorPartnersCallout`, `TeamAccessComparison`

## Tech notes

- Pure presentation; no DB, no edge functions, no new deps.
- Survey state held in `useState` inside PricingPage (no localStorage — keeps the flow honest each visit; can add later).
- Pricing numbers pulled from existing `SUBSCRIPTION_TIERS` (useSubscription) and `COACHING_TIERS` (coachingTiers config) — no duplication of source of truth.
- CTAs reuse existing `createCheckout(priceId, annual)` and `/consultation` paths.
- Mobile: stepper becomes vertical, card stacks naturally.

## Out of scope

- Saving survey answers to backend / analytics (can add later).
- A/B testing the survey vs no-survey.
- Translating recommendations into a comparison matrix of 2–3 nearby tiers (keep it to ONE recommendation for clarity).

## Risk / open question

If the user picks "100+ clients" the result will be Enterprise, which is "Custom" pricing — the bundle card will show "Talk to sales" instead of a dollar bundle. Confirm that's acceptable, or I can compute an indicative Enterprise bundle number.
