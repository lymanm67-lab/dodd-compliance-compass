# Memory: project/pricing-tiers-v2
Updated: 2026-02-01

## Pricing Tiers (Premium Market Positioning - Updated 2026-02-01)
Based on competitive analysis - competitors charge $75-$300/month for partial solutions.
**Raised all tiers 50-70% to capture full system value and match market expectations.**

### Current Pricing Structure (Premium)
| Tier | Monthly | Annual | Trial | Client Range | Stripe Price ID | Product ID |
|------|---------|--------|-------|--------------|-----------------|------------|
| Starter | $79 | $59 | None | <5 clients | price_1Sw79BLMtnFcNpvT1Ip1epQp | prod_TtuzgkiAs7dbsT |
| Growth | $149 | $119 | 15 days | 5-15 clients | price_1Sw79DLMtnFcNpvTdgOxAfWX | prod_Ttuzg0lDI7GT1U |
| Professional | $249 | $199 | 15 days | 15-50 clients | price_1Sw79ELMtnFcNpvTs3triul6 | prod_Ttuz97s8A71kvr |
| Agency | $349 | $279 | 15 days | 50-100 clients | price_1Sw79FLMtnFcNpvTmeLYSCgo | prod_TtuzvbfFz1Iz31 |
| Enterprise | $599 | $499 | 15 days | 100+ clients | price_1Sw79GLMtnFcNpvTWOjmuf1i | prod_Ttuz2zxsEgti30 |

## Pricing Rationale (2026-02-01)
| Tier | Old Price | New Price | Change | Justification |
|------|-----------|-----------|--------|---------------|
| Starter | $29 | $79 | +$50 (+172%) | Still below competitor floor ($75), full system access |
| Growth | $69 | $149 | +$80 (+116%) | EVV + County Board Tracker = $100+/mo value |
| Professional | $129 | $249 | +$120 (+93%) | 837P automation saves $200+/mo in billing labor |
| Agency | $179 | $349 | +$170 (+95%) | Revenue forecasting + legal templates = enterprise value |
| Enterprise | $449 | $599 | +$150 (+33%) | Payroll integration + marketplace = high-stakes features |

## Market Positioning
- **Competitor Range**: $75-$300/month for PARTIAL solutions (billing OR compliance)
- **Our Value**: Full compliance + billing + EVV + payroll in ONE system
- **Price Position**: Mid-to-premium within market, justified by comprehensive feature set

## Legacy Products (Grandfathered - for existing subscribers)
The check-subscription function maintains backward compatibility:
- prod_TtufZWIIbkIvNP → professional ($129)
- prod_TtufnUAJ1BIizj → enterprise ($449)
- prod_TtSNcQNtCgFXdn → starter ($29)
- prod_TtSNDlYCpD6CZd → growth ($69)
- prod_TtSNd5VLC0nWqc → agency ($179)

## Key Files
- `src/hooks/useSubscription.tsx` - SUBSCRIPTION_TIERS configuration
- `supabase/functions/check-subscription/index.ts` - Product ID to tier mapping
- `supabase/functions/create-checkout/index.ts` - Price IDs and trial logic
- `src/components/PricingSection.tsx` - Main pricing display
