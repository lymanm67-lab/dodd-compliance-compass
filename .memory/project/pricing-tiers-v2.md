# Memory: project/pricing-tiers-v2
Updated: 2026-01-31

## Pricing Tiers (Market-Competitive)
Based on competitive analysis against Therap, Brittco, Giv Healthcare, and Primary Solutions.

### Current Pricing Structure
| Tier | Monthly | Annual | Trial | Stripe Price ID | Product ID |
|------|---------|--------|-------|-----------------|------------|
| Starter | $29 | $24 | None | price_1SvfSfLMtnFcNpvTZx36PLFv | prod_TtSNcQNtCgFXdn |
| Growth | $69 | $55 | 15 days | price_1SvfSgLMtnFcNpvTLvO0EEL8 | prod_TtSNDlYCpD6CZd |
| Professional | $99 | $69 | 15 days | price_1SvfShLMtnFcNpvT0xeWAY7u | prod_TtSNThJ6X42EC5 |
| Agency | $179 | $125 | 15 days | price_1SvfSiLMtnFcNpvTtWMQ6Qkr | prod_TtSNd5VLC0nWqc |
| Enterprise | $349 | $245 | 15 days | price_1SvfSjLMtnFcNpvTUJcQUw4P | prod_TtSNPQe6PAfaJQ |

## Trial Configuration
- Growth and above tiers get 15-day free trial via Stripe `subscription_data.trial_period_days`
- Starter tier has no trial (direct subscription)
- Configured in `supabase/functions/create-checkout/index.ts`

## Consultation Value Proposition
Added `ConsultationValueComparison` component showing App vs App+Consultation:
- **App Only**: Compliance tools, self-paced training
- **App + Consultation**: Personalized roadmap, 1-on-1 guidance, audit prep, policy review, faster certification, ongoing coaching

## Key Files
- `src/hooks/useSubscription.tsx` - SUBSCRIPTION_TIERS configuration
- `supabase/functions/check-subscription/index.ts` - Product ID to tier mapping
- `supabase/functions/create-checkout/index.ts` - Trial logic and checkout
- `src/components/ConsultationValueComparison.tsx` - App vs Consultation comparison
- `src/components/InPageUpgradeCTA.tsx` - Upgrade prompt tier prices
- `src/components/FeatureComparisonTable.tsx` - Feature comparison prices
- `src/components/PricingSection.tsx` - Main pricing display

## Legacy Products (for existing subscribers)
The check-subscription function maintains backward compatibility with legacy Stripe products:
- prod_TVvoaBMY56VTfg → starter
- prod_TVvpZWgNXau2rh → growth
- prod_TVvp6tylA42gqP → professional
- prod_TVvp9zARrVjj4V → agency
- prod_TVvpVlNdJ97pDd → enterprise

## Positioning
"Compliance Intelligence Layer" - Works alongside billing systems (Brittco, Therap) rather than replacing them.
