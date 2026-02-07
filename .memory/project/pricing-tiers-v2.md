# Memory: project/pricing-tiers-v2
Updated: 2026-02-02

## Pricing Tiers - QUARTERLY BILLING (Updated 2026-02-07)
All plans are now billed quarterly to reduce churn. 20% discount for annual billing.

### Current Pricing Structure (Quarterly Billing)
| Tier | Quarterly | Annual | Monthly Equiv | Trial | Client Range | Quarterly Price ID | Annual Price ID | Product ID | Annual Product ID |
|------|-----------|--------|---------------|-------|--------------|-------------------|-----------------|------------|-------------------|
| Starter | $327 | $1,046 | $87-109 | 15 days | <5 clients | price_1Sw7GLLMtnFcNpvTxCEP5TKi | price_1Sy7XgLMtnFcNpvTN187Oe8h | prod_Ttv6bThmrySQyY | prod_TvzWVJ7zrIOV10 |
| Growth | $627 | $2,006 | $167-209 | 15 days | 5-15 clients | price_1Sw7GMLMtnFcNpvTeB5ieIeX | price_1Sy7XhLMtnFcNpvTQdId5e8O | prod_Ttv6Png8nsxHtE | prod_TvzW9ohlaiMxs3 |
| Professional | $1,047 | $3,350 | $279-349 | 15 days | 15-50 clients | price_1Sw7GNLMtnFcNpvT4yziiEzu | price_1Sy7XiLMtnFcNpvT1THgZKaW | prod_Ttv6CVaI73XDWG | prod_TvzWPCrkUYrhXG |
| Agency | $1,467 | $4,694 | $391-489 | 15 days | 50-100 clients | price_1Sw7GOLMtnFcNpvTghvwQ6AA | price_1Sy7XjLMtnFcNpvTCipWyZWY | prod_Ttv6ZnW9Ff9BUz | prod_TvzWlSVZDAwkaQ |
| Enterprise | $2,517 | $8,054 | $671-839 | 15 days | 100+ clients | price_1Sw7GPLMtnFcNpvTmLAZ3nYf | price_1Sy7XjLMtnFcNpvTqfwTVAGe | prod_Ttv63LX8HAU0mM | prod_TvzWzfGCkJUEZ7 |

## Per-Seat Pricing (Added 2026-02-02)
| Item | Price | Included | Eligible Tiers | Price ID | Product ID |
|------|-------|----------|----------------|----------|------------|
| Additional Team Seat | $25/month | 5 seats included | Agency, Enterprise | price_1SwCauLMtnFcNpvTwLqk0NNW | prod_Tu0cX5WmusqFKd |

### Seat Pricing Rationale
- 5 seats included in Agency/Enterprise base price
- $25/seat/month for seats 6+
- Industry standard model (Slack, Notion)
- Reduces friction while enabling growth revenue

## Billing Rationale (2026-02-01)
| Change | Reason |
|--------|--------|
| Quarterly billing | Prevents quick churn, 3-month minimum commitment |
| 15% annual discount | Incentivizes longer commitments |
| Premium pricing | Competitors charge $75-$300/mo for PARTIAL solutions |

## Market Positioning
- **Competitor Range**: $75-$300/month for partial solutions (billing OR compliance)
- **Our Value**: Full compliance + billing + EVV + payroll in ONE system
- **Quarterly billing**: Reduces churn, ensures commitment
- **Price Position**: Mid-to-premium, justified by comprehensive feature set

## Legacy Products (Grandfathered - for existing subscribers)
The check-subscription function maintains backward compatibility for all legacy products.

## Key Files
- `src/hooks/useSubscription.tsx` - SUBSCRIPTION_TIERS configuration
- `src/hooks/useTeamSeats.tsx` - Seat limit and pricing logic
- `src/components/teams/SeatLimitBanner.tsx` - Seat upgrade UI
- `supabase/functions/create-seat-checkout/index.ts` - Seat purchase checkout
- `supabase/functions/check-subscription/index.ts` - Product ID to tier mapping
- `supabase/functions/create-checkout/index.ts` - Price IDs and trial logic
- `src/components/PricingSection.tsx` - Main pricing display
