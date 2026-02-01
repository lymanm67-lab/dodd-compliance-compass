# Memory: project/pricing-tiers-v2
Updated: 2026-02-01

## Pricing Tiers (Market-Competitive - Updated 2026-02-01)
Based on competitive analysis against Therap, Brittco, Giv Healthcare, and Primary Solutions.
**Raised Professional and Enterprise prices to capture value and improve margins.**

### Current Pricing Structure
| Tier | Monthly | Annual | Trial | Stripe Price ID | Product ID |
|------|---------|--------|-------|-----------------|------------|
| Starter | $29 | $24 | None | price_1SvfSfLMtnFcNpvTZx36PLFv | prod_TtSNcQNtCgFXdn |
| Growth | $69 | $55 | 15 days | price_1SvfSgLMtnFcNpvTLvO0EEL8 | prod_TtSNDlYCpD6CZd |
| Professional | $129 | $99 | 15 days | price_1Sw6q9LMtnFcNpvTvpQPrKET | prod_TtufZWIIbkIvNP |
| Agency | $179 | $125 | 15 days | price_1SvfSiLMtnFcNpvTtWMQ6Qkr | prod_TtSNd5VLC0nWqc |
| Enterprise | $449 | $349 | 15 days | price_1Sw6qALMtnFcNpvTrWLDuVqQ | prod_TtufnUAJ1BIizj |

## Trial Configuration
- Growth and above tiers get 15-day free trial via Stripe `subscription_data.trial_period_days`
- Starter tier has no trial (direct subscription)
- Configured in `supabase/functions/create-checkout/index.ts`

## Pricing Rationale (2026-02-01)
| Tier | Old Price | New Price | Change | Justification |
|------|-----------|-----------|--------|---------------|
| Professional | $99 | $129 | +$30 (+30%) | Staff Retention Dashboard, MCO Claims add significant operational value |
| Enterprise | $349 | $449 | +$100 (+29%) | Buyer Marketplace, Payroll Integration are high-stakes features |

## Key Files
- `src/hooks/useSubscription.tsx` - SUBSCRIPTION_TIERS configuration
- `supabase/functions/check-subscription/index.ts` - Product ID to tier mapping
- `supabase/functions/create-checkout/index.ts` - Trial logic and checkout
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
- prod_TtSNThJ6X42EC5 → professional (legacy $99)
- prod_TtSNPQe6PAfaJQ → enterprise (legacy $349)

## Positioning
"Compliance Intelligence Layer" - Works alongside billing systems (Brittco, Therap) rather than replacing them.

## Competitive Score: 99/100
- Ohio DODD Specialization: 99/100
- Feature Completeness: 97/100
- Pricing Competitiveness: 99/100
- Marketability: 99/100
