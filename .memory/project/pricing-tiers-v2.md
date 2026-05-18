# Memory: project/pricing-tiers-v2
Updated: 2026-05-18

## Pricing Tiers — QUARTERLY BILLING (current)
All plans billed quarterly. Annual option ~10% off and uses Stripe one-time payment so BNPL (Affirm/Klarna/Afterpay) is available.

### Current Pricing (App-only subscription)
| Tier | Quarterly | Annual (one-time) | Quarterly Price ID | Annual Price ID |
|------|-----------|-------------------|--------------------|-----------------|
| Starter | $447 | $1,609 | price_1TUu8tKM3bFtsNWNOpl1AJck | price_1TYVmHKM3bFtsNWNm1QJQMUB |
| Professional | $1,047 | $3,770 | price_1TYVLXKM3bFtsNWNQGr8HA9q | price_1TYVmIKM3bFtsNWNWvUQjwMa |
| Agency | $1,468 | $5,283 | price_1TYVLeKM3bFtsNWNgrltHT3G | price_1TYVmJKM3bFtsNWNZrUoEmRj |
| Enterprise | $2,517 | $9,061 | price_1TYVLlKM3bFtsNWNL6wrIs5h | price_1TYVmKKM3bFtsNWNdOUcdeab |

### App + Year of Coaching Bundle
| Tier | Quarterly | Annual (one-time) | Quarterly Price ID | Annual Price ID |
|------|-----------|-------------------|--------------------|-----------------|
| Starter | $1,997 | $7,189 | price_1TYVdTKM3bFtsNWN9fqjrG41 | price_1TYVmLKM3bFtsNWN92RIZJaX |
| Professional | $2,697 | $9,709 | price_1TYVdWKM3bFtsNWNv3hMEruX | price_1TYVmMKM3bFtsNWNlYOCzJo5 |
| Agency | $4,197 | $15,109 | price_1TYVdcKM3bFtsNWNdaeTDNai | price_1TYVmPKM3bFtsNWNncbEMnJw |
| Enterprise | $6,250 | $22,500 | price_1TYVdhKM3bFtsNWNs0aP2umT | price_1TYVmPKM3bFtsNWNVNqlt7qM |

### Notes
- Source of truth: `src/hooks/useSubscription.tsx` (`SUBSCRIPTION_TIERS`) and `src/config/checkoutPrices.ts` (`CHECKOUT_PRICES`).
- Quarterly = Stripe `mode: subscription`. Annual = `mode: payment` (one-time, enables BNPL).
- Growth tier exists in the `SubscriptionTier` type and feature gates for legacy/back-compat but is **not sold** on the pricing page.
- Prices are whole-dollar in code so display matches what Stripe charges. Do NOT reintroduce `.15` / `.50` cents on `quarterlyPrice`.

## Per-Seat Pricing
| Item | Price | Included | Eligible Tiers | Price ID |
|------|-------|----------|----------------|----------|
| Additional Team Seat | $25/month | 5 seats included | Agency, Enterprise | price_1SwCauLMtnFcNpvTwLqk0NNW |

## Key Files
- `src/hooks/useSubscription.tsx` — SUBSCRIPTION_TIERS
- `src/config/checkoutPrices.ts` — CHECKOUT_PRICES (tier × bundle × cadence)
- `src/pages/CheckoutPage.tsx` — two-step checkout (bundle, cadence)
- `src/components/pricing/PlanComparisonGrid.tsx` — pricing display
- `supabase/functions/create-checkout/index.ts` — checkout session
- `supabase/functions/check-subscription/index.ts` — product → tier mapping
