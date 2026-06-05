# Webinar Bonus Resources Build Plan

Four deliverables tied to the Pause Readiness webinar bonuses. Each is gated to registered attendees (checked via `webinar_registrations` row for the user's email).

---

## 1. Provider Readiness PDF Workbook ($97)

**Recommendation: hybrid** — ship a real branded ~15-page PDF generated once via reportlab (fast, consistent, no per-user infra), stored in a public bucket, downloadable from the webinar page and a post-registration thank-you panel.

- Generate `pause-readiness-workbook.pdf` with reportlab (FocusOS brand, phase-themed sections matching the webinar agenda: Self-Assessment, Documentation Gaps, ISP Alignment, MUI Readiness, 90-Day Plan, Worksheets).
- Upload to new public `webinar-resources` bucket.
- Add "Download Workbook" button in `MASTERCLASS_BONUSES` card #1 + in the registration success state.
- No DB changes.

## 2. Template Library ($147) — in-app, edit + export

- New route `/pause-readiness/templates` (gated to registrants).
- Tables:
  - `pause_readiness_templates` (seed: id, slug, title, category, body_markdown, description) — public read.
  - `pause_readiness_template_drafts` (user_id, template_id, body_markdown, updated_at) — RLS owner-only.
- Seed ~8 templates: Policies & Procedures, ISP template, Progress Note, Incident/MUI report, Staff training log, Self-Audit checklist, BSP template, Service Documentation.
- UI: list grid → editor page using existing rich-text component (TipTap if already in project, else `react-simple-wysiwyg`).
- Export: DOCX via `docx` npm package, PDF via existing pdf util or `jspdf`.
- Link from bonuses card #2 + LEARN sidebar under Pause Readiness.

## 3. 1:1 File Review Booking ($297) — Calendly-style scheduler

- New route `/pause-readiness/file-review` (gated to registrants).
- Tables:
  - `file_review_bookings` (user_id, slot_start, slot_end, status, notes, files jsonb, created_at) — RLS owner read/insert; admin read all.
  - `file_review_availability` (weekday, start_time, end_time, slot_minutes) — admin-managed; default M–F 9a–4p ET, 30-min slots.
- UI: 2-week grid, pick day → available slots → form (notes + file upload to private `file-review-uploads` bucket, RLS owner-only).
- Edge function `file-review-booking-email`: sends confirmation to attendee, CCs lymanm67@gmail.com and info@focuseddriven.com with booking + file links (signed URLs).
- Prevent double-booking via unique partial index on `(slot_start) WHERE status='confirmed'`.

## 4. Private 90-Day Community — in-app

- New route `/pause-readiness/community` (gated to active membership).
- Tables:
  - `pause_readiness_community_members` (user_id pk, joined_at, expires_at = joined_at + 90d) — RLS owner read; auto-insert on webinar registration via trigger.
  - `pause_readiness_community_posts` (user_id, title, body, created_at) — RLS: select if active member, insert if active member, update/delete owner-only.
  - `pause_readiness_community_comments` (post_id, user_id, body, created_at) — same RLS pattern.
- UI: feed (newest first), post composer, comment thread, member badge with days remaining; sonner toasts; empty state with seeded welcome post.
- Helper `is_active_community_member(uid)` SECURITY DEFINER for policies.
- Expiry: enforced in policies (`expires_at > now()`); no cron needed.

---

## Shared / Gating

- Helper `is_pause_webinar_registrant(uid)` (SECURITY DEFINER) checks `webinar_registrations` by joining auth.users email — reused by routes #2, #3, #4.
- Route guards: `<RegistrantGate>` wrapper redirects non-registrants to `/webinars/dodd-pause-readiness#register`.
- Bonuses card on webinar page: each of the 4 items gets a real CTA (Download / Open Library / Book Review / Enter Community) instead of decorative text.

## Technical details

- Migrations: 4 (templates+drafts, bookings+availability, community 3 tables, helper functions+triggers). Each includes GRANTs + RLS + policies in the same migration.
- Buckets: `webinar-resources` (public), `file-review-uploads` (private, RLS owner-only).
- Edge function: `file-review-booking-email` (uses existing Resend setup, CCs required addresses per memory).
- Files: ~18 new components/pages, 4 migrations, 1 edge function, 1 generated PDF asset, route registrations in `App.tsx`, sidebar entries in LEARN hub.
- Reuse: existing `useDataFetch`, `AuthLoadingState`, `PageHeader`, `Card variant`/`phaseTheme`, sonner, ResponsiveTable patterns per project memory.

## Out of scope

- Admin UI for templates/availability management (seed via SQL; can ship later).
- Notifications/digest emails for community.
- Reminder emails / reschedule flow for bookings (manual via team for v1).

## Build order (suggested, each separately verifiable)

1. PDF Workbook (smallest, no DB).
2. Gating helper + RegistrantGate.
3. Template Library.
4. File Review Booking + email.
5. Community.
