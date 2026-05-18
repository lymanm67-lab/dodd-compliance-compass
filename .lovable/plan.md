## Goal

Replace the single "Reserve coaching" / app-only buttons with a 2-stage flow:

1. **Pricing card** — for each tier, two buttons: **Get App only** and **Get App + Year of Coaching**. Clicking sends the user to a new `/checkout` page with the tier + bundle type preselected.
2. **/checkout page** — confirms tier and bundle type, then lets the user pick **billing cadence**: Quarterly (recurring) or Annual paid upfront with financing (Affirm / Klarna / Afterpay). Clicking "Continue to payment" launches the right Stripe Checkout session.

## Checkout page behavior

Header shows tier name, what's included (App only OR App + Year of Coaching), and a toggle between the two if the user wants to switch on the page.

Two cadence cards:

- **Quarterly** — "$X / quarter, billed every 3 months. Cancel anytime." → Stripe Checkout in `subscription` mode using the existing quarterly recurring price.
- **Annual (pay over time)** — "$Y / year. Split into 4 interest-free payments or finance over months with Affirm / Klarna / Afterpay." Shows discounted annual total (~10% off paying upfront vs. 4× quarterly). → Stripe Checkout in `payment` mode (one-time charge) with `payment_method_types: ['card','affirm','klarna','afterpay_clearpay']`, granting 12 months of access.

Stripe BNPL methods only work on one-time `payment` sessions, so the annual option must be a one-time charge, not a recurring subscription. Access expiry is tracked via subscription metadata `access_until = now + 12 months` written on success.

## Prices to create in Stripe (live)

Quarterly recurring (already exist):
- App-only: existing per-tier `priceId` in `SUBSCRIPTION_TIERS`
- Bundle: existing `BUNDLE_PRICE_ID` in `PlanComparisonGrid.tsx`

Annual one-time (NEW, ~10% off paying upfront vs 4× quarterly):

| Tier | App-only annual | Bundle annual |
|---|---|---|
| Starter | $1,609 (existing recurring → recreate as one-time) | ~$7,189 (10% off $7,988) |
| Professional | $3,769 (existing recurring → recreate as one-time) | ~$9,709 (10% off $10,788) |
| Agency | $5,283 (existing recurring → recreate as one-time) | ~$15,109 (10% off $16,788) |
| Enterprise | $9,061 (existing recurring → recreate as one-time) | ~$22,500 (10% off $25,000) |

All 8 new prices created as `type: one_time` on the existing products. Existing recurring annual prices stay untouched but are unused by the new flow.

## Code changes

```text
src/pages/PricingPage.tsx
  └─ unchanged

src/components/pricing/PlanComparisonGrid.tsx
  ├─ replace single "Reserve coaching" button with two buttons:
  │    [Get App only] [Get App + Year of Coaching]
  └─ both navigate to /checkout?tier={tier}&bundle={app|coaching}

src/pages/CheckoutPage.tsx                              (NEW)
  ├─ reads ?tier= and ?bundle= from query
  ├─ shows tier summary + bundle toggle
  ├─ two cadence cards: Quarterly / Annual-financed
  └─ on Continue → invokes create-checkout edge fn

src/App.tsx
  └─ add <Route path="/checkout" element={<CheckoutPage />} />

src/config/checkoutPrices.ts                            (NEW)
  └─ centralised map: { tier, bundle, cadence } → { priceId, mode }

supabase/functions/create-checkout/index.ts
  ├─ accept new request fields: { priceId, mode }
  ├─ when mode === "payment": create one-time session with
  │   payment_method_types: ['card','affirm','klarna','afterpay_clearpay']
  │   metadata.access_until = ISO date 12 months from now
  └─ when mode === "subscription": existing recurring flow
```

The hook `useSubscription.createCheckout` gets a second arg shape `{ priceId, mode }` (backwards compatible).

## Open items I'll need to action during build

1. Use `stripe_api_execute` to create the 8 new one-time prices on existing products.
2. Confirm Affirm/Klarna/Afterpay are enabled on the Stripe account (in live mode). If any aren't, checkout will reject those `payment_method_types`. I'll surface a clear error and fall back to card-only if not enabled.
3. Update `check-subscription` to also recognise one-time annual payments via `customer.charges` + metadata `access_until` (so annual buyers show as subscribed for 12 months). This keeps existing recurring users unaffected.

## Out of scope

- Refund/proration logic if a user upgrades mid-annual term — keep manual for now.
- Changing the recommender / 4-tier grid layout.
- Coaching delivery automation — bundle still creates the coaching customer record the same way the current "Reserve coaching" path did.