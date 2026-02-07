# Memory: project/founding-member-program
Updated: 2026-02-07

## Founding Member Program

### Overview
Exclusive 72-hour webinar attendee offer with 25% discount locked for life.

### Stripe Configuration
| Item | Value |
|------|-------|
| Coupon ID | `ERx1cC4i` |
| Promo Code | `FOUNDING2026` |
| Discount | 25% off |
| Duration | Lifetime (price locked for life) |

### Activation URL
`/pricing?promo=FOUNDING2026` — triggers founding member banner with 72-hour countdown

### Founding Member Perks
| Perk | Detail |
|------|--------|
| Badge | Permanent "Founding Member" badge on profile/dashboard |
| Subscription discount | 25% off any tier, locked for life |
| Consulting discount | 25% off consulting services |
| Mock Audit discount | 25% off Live Mock Audits |
| Event discounts | 25% off all future events/services |
| VIP Onboarding | Personal kickoff call, custom roadmap, priority training |
| Priority Support | Dedicated channel, monthly office hours, early access |
| Recognition | Featured in success stories, exclusive event invites, beta access |

### Scarcity
- Only 25 Founding Member spots available

### Database
- Table: `public.founding_members` (user_id, promo_code, tier, perks JSONB)
- RLS: Users can read own status; insert on sign-up

### Key Files
- `src/components/pricing/FoundingMemberBanner.tsx` - Countdown timer & perks display
- `src/components/pricing/FoundingMemberBadge.tsx` - Reusable badge component
- `src/components/pricing/FoundingMemberBonuses.tsx` - 4-card bonuses section
- `src/components/pricing/FreeTierCard.tsx` - Free tier card in pricing grid
- `src/hooks/useFoundingMember.tsx` - Founding member state & promo helpers
- `supabase/functions/create-checkout/index.ts` - Passes coupon to Stripe
- `supabase/functions/check-subscription/index.ts` - Detects & tracks founding members
