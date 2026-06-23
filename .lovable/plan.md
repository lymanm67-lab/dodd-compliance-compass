# Funded and Ready: DODD Provider Pause Financing Series

**Scope: Large** (new DB tables, ~15+ new files, 9 email templates, admin CRUD, registration logic). Recommend keeping Plan Mode on through approval — implementation will be one big build.

## 1. Database (1 migration)

New tables (all in `public`, with GRANTs + RLS):

- `webinar_series` — id, slug (`funded-and-ready`), title, subtitle, hero copy, brand color tokens, active flag
- `webinar_sessions` — series_id, session_number, scheduled_at (tz), title, focus_area, description, status (`upcoming|live|replay|closed`), replay_url, zoom_url, pricing_model (`free|paid|focusos_included`), price_cents, bonus_text, cta_label, cta_url, guest_speaker_id
- `webinar_guest_speakers` — name, title, company, photo_url, bio, expertise, contact_url, disclaimer_override
- `webinar_series_registrations` — series_id, email, first_name, last_name, phone, audience_type, registration_type (`single|full_series`), session_ids (uuid[]), utm fields, source
- Seed all 9 sessions + series row in same migration.

RLS: public SELECT on sessions/speakers/series; INSERT open for registrations (rate-limited via edge function); admin-only writes via `has_role(auth.uid(),'admin')`.

## 2. Public page: `/webinars/funded-and-ready`

New route + page composed of section components in `src/components/fundedAndReady/`:

1. `HeroSection` — headline, subheadline, supporting copy, primary + secondary CTAs (scroll to schedule / open registration sheet)
2. `WebinarScheduleSection` — fetches `webinar_sessions`, renders cards (date, title, focus, description, Register button, Add to Calendar `.ics` download)
3. `WhoThisIsForSection` — 6 audience chips
4. `WhatYouWillLearnSection` — 8 outcomes
5. `FundingWithoutReadinessSection` — risk framing copy
6. `FeaturedGuestSection` — dynamic per next-upcoming session
7. `DisclaimerSection`
8. `FocusOSTrialOfferSection` — links to existing trial flow
9. `FinalCTASection`

Reuse navy/teal/white/gold by extending the existing pause-webinar token usage; no new global tokens.

Add route to App.tsx and a sitemap entry. Add `useAutoSEO` (title <60, meta <160).

## 3. Registration flow

- `RegistrationSheet` (shadcn Sheet) opens from any Register CTA
- Form: name, email, phone, audience type, choice of "single session" (multi-select chips) or "full series"
- Submits to new edge function `funded-and-ready-register` (honeypot + rate-limit, writes to `webinar_series_registrations`, enqueues confirmation email, optional session-specific reminders)
- On success: toast + redirect to existing `/webinars/dodd-pause-readiness/confirmation` (reused) with series context

## 4. Email templates (9 new React Email tsx in `_shared/transactional-email-templates/`)

Registered in `registry.ts`, sent via existing `send-transactional-email`:

- `funded-ready-registration-confirmation`
- `funded-ready-24h-reminder`
- `funded-ready-1h-reminder`
- `funded-ready-replay-available`
- `funded-ready-focusos-trial-offer`
- `funded-ready-final-cta-consultation`
- `funded-ready-admin-registration-notify` (to lymanm67@ + info@focuseddriven.com)

Tone: professional, plain-spoken, no fear language. Dark navy + teal + gold inline styles, white body bg.

Scheduling: extend existing reminder cron pattern (per memory: `webinar-attendee-reminder` function) to read `webinar_sessions` + `webinar_series_registrations` and dispatch 24h/1h reminders with idempotency keys `funded-ready-{kind}-{sessionId}-{regId}`.

## 5. Admin: `/admin/funded-and-ready`

Single page with tabs:

- **Sessions**: table + create/edit dialog (date, title, focus, description, status, zoom url, replay url, pricing, bonus, cta, guest speaker selector)
- **Guest Speakers**: CRUD + photo upload to Supabase Storage bucket `webinar-guest-photos` (create bucket in migration, public read)
- **Registrations**: filter by session, CSV export, count per session
- **Series Settings**: hero copy, active toggle

Protected by `RoleGate` (`admin` role per memory).

Link from existing admin nav (`WebinarInsightsPage` area).

## 6. Files to create

```
supabase/migrations/<ts>_funded_and_ready_series.sql
supabase/functions/funded-and-ready-register/index.ts
supabase/functions/funded-and-ready-reminders/index.ts
supabase/functions/_shared/transactional-email-templates/funded-ready-*.tsx  (7 files)
src/pages/FundedAndReadyPage.tsx
src/pages/admin/FundedAndReadyAdminPage.tsx
src/components/fundedAndReady/{Hero,Schedule,WhoFor,WhatLearn,RiskCopy,FeaturedGuest,Disclaimer,TrialOffer,FinalCTA,RegistrationSheet,SessionCard}.tsx
src/config/fundedAndReadySeries.ts  (static copy: audiences, outcomes, disclaimers)
src/lib/ics.ts  (calendar export helper)
```

Files edited: `App.tsx` (route), `registry.ts` (templates), sitemap, admin sidebar.

## 7. Out of scope (confirm if you want included)

- Paid checkout for "paid" sessions (Stripe wiring) — schema supports it but UI will say "Contact for access" until you green-light Stripe wiring
- Replacing/retiring the existing `/webinars/dodd-pause-readiness` page — left intact
- Public guest-speaker submission form

## Open questions

1. Should the existing pause webinar registrants be auto-imported into the new series, or kept separate?
2. For "paid" sessions, do you want Stripe checkout now or stub-only?
3. Should the Zoom link be one recurring link for the whole series or unique per session?
