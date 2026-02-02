# Memory: project/pricing-tiers-v2
Updated: 2026-02-02

## Pricing Tiers - QUARTERLY BILLING (Updated 2026-02-01)
All plans are now billed quarterly to reduce churn. 15% discount for annual billing.

### Current Pricing Structure (Quarterly Billing)
| Tier | Quarterly | Annual | Monthly Equiv | Trial | Client Range | Quarterly Price ID | Annual Price ID | Product ID |
|------|-----------|--------|---------------|-------|--------------|-------------------|-----------------|------------|
| Starter | $237 | $806 | $67-79 | None | <5 clients | price_1Sw7GLLMtnFcNpvTxCEP5TKi | price_1Sw7GWLMtnFcNpvTbV0bU8u3 | prod_Ttv6bThmrySQyY |
| Growth | $447 | $1,520 | $127-149 | 15 days | 5-15 clients | price_1Sw7GMLMtnFcNpvTeB5ieIeX | price_1Sw7GXLMtnFcNpvTGRoyhhlz | prod_Ttv6Png8nsxHtE |
| Professional | $747 | $2,540 | $212-249 | 15 days | 15-50 clients | price_1Sw7GNLMtnFcNpvT4yziiEzu | price_1Sw7GYLMtnFcNpvTZUCnLEJP | prod_Ttv6CVaI73XDWG |
| Agency | $1,047 | $3,560 | $297-349 | 15 days | 50-100 clients | price_1Sw7GOLMtnFcNpvTghvwQ6AA | price_1Sw7GYLMtnFcNpvTRHHLYDFB | prod_Ttv6ZnW9Ff9BUz |
| Enterprise | $1,797 | $6,110 | $509-599 | 15 days | 100+ clients | price_1Sw7GPLMtnFcNpvTmLAZ3nYf | price_1Sw7GZLMtnFcNpvTgamajNtQ | prod_Ttv63LX8HAU0mM |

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
