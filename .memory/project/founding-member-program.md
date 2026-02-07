# Memory: project/founding-member-program
Updated: 2026-02-07

## Founding Member Program

### Overview
Exclusive 72-hour webinar attendee offer with 30% discount locked for first year of subscription.

### Stripe Configuration
| Item | Value |
|------|-------|
| Coupon ID | `3HrEK99w` |
| Promo Code | `FOUNDING2026` |
| Discount | 30% off |
| Duration | 12 months (repeating) |

### Activation URL
`/pricing?promo=FOUNDING2026` — triggers founding member banner with 72-hour countdown

### Founding Member Perks
| Perk | Detail |
|------|--------|
| Badge | Permanent "Founding Member" badge on profile/dashboard |
| Subscription discount | 30% off first year (any tier) |
| Consulting discount | 30% off consulting services |
| Mock Audit discount | 30% off Live Mock Audits |
| Event discounts | 30% off all future events/services |

### Database
- Table: `public.founding_members` (user_id, promo_code, tier, perks JSONB)
- RLS: Users can read own status; insert on sign-up

### Key Files
- `src/components/pricing/FoundingMemberBanner.tsx` - Countdown timer & perks display
- `src/components/pricing/FoundingMemberBadge.tsx` - Reusable badge component
- `src/components/pricing/FreeTierCard.tsx` - Free tier card in pricing grid
- `src/hooks/useFoundingMember.tsx` - Founding member state & promo helpers
- `supabase/functions/create-checkout/index.ts` - Passes coupon to Stripe
- `supabase/functions/check-subscription/index.ts` - Detects & tracks founding members
