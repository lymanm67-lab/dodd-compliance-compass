# DODD New Provider Pause — Aspiring Provider Track

Turn DODD's 6-month moratorium into FocusOS's biggest lead-gen funnel. Capture aspiring providers now, nurture them for 6 months, convert when the pause lifts.

## Goals

1. Give aspiring providers a clear, gamified 6-month roadmap so they walk in application-ready on Day 1 of the lift.
2. Capture them as leads (no payment required) and stay top-of-mind via automated email drip.
3. Existing FocusOS users get a banner so they can refer friends/family.

---

## 1. Public Landing Page — `/dodd-pause-prep`

SEO-optimized AIDA page targeting "DODD new provider pause", "become DODD provider Ohio 2026", "DODD moratorium prep".

- Hero: live countdown timer to estimated pause-lift date (configurable in admin)
- 3-phase roadmap visual (Months 1-2 / 3-4 / 5-6)
- Lead capture form (name, email, county, target service line — NMT, HPC, Adult Day, VocHab, Home Health) → writes to new `aspiring_providers` table
- Social proof: existing provider testimonials
- CTA: "Start Free 6-Month Prep Track"

## 2. New User Role — `aspiring_provider`

- Add to `app_role` enum
- New signup path at `/aspiring-signup` (or auto-assigned when lead converts to account)
- `RoleGate` hides live-ops nav (EVV, Billing, Scheduling, Shift Notes) — replaced with a single **Pause Prep Hub** entry
- Existing roles unaffected

## 3. Pause Prep Hub — `/pause-prep`

Single dashboard with:

- **Countdown banner** to estimated lift date
- **3-phase roadmap** (uses existing `useJourneyCompletion` pattern):
  - **Months 1-2 — Foundation:** LLC formation, EIN, business banking, NPI registration, HIPAA training, BCI/FBI background checks
  - **Months 3-4 — Compliance Mastery:** OAC 5123 study modules, MUI/UI training, person-centered planning, DSP core competencies, mock OAC quizzes
  - **Months 5-6 — Application Ready:** Mock DODD application walkthrough, policies & procedures pack, sample care plans, mock site visit using existing Site Visit Prep, county board outreach via existing County Board Portal
- **Document Vault** — Supabase storage bucket `aspiring-provider-docs` (private, owner-only RLS) for collecting required certs as they earn them
- **Progress %, points, badges** via existing achievements system
- Reuses: Paperwork Playbook, First Client Roadmap, Compliance Hub (read-only), Coach Hub (limited access)

## 4. Lead-Gen + Nurture Automation

- New table `aspiring_providers` (email, name, county, service_line, signup_source, converted_to_user_id, created_at)
- Public lead form proxied via edge function `aspiring-lead-capture` (rate-limited honeypot pattern per security memory)
- 6-month transactional email drip via Lovable Emails:
  - Day 0: Welcome + roadmap PDF
  - Week 2, 4, 8, 12, 16, 20, 24: Phase milestones + tips
  - Day 180: "Pause is lifting — submit your application" → upgrade CTA
- CC `info@focuseddriven.com` per memory

## 5. Existing-User Banner

Site-wide dismissible banner on dashboard for existing users: "DODD paused new providers — know someone who wants to apply? Refer them." → links to `/dodd-pause-prep?ref={user_id}` (ties into existing Affiliate Program for 20% commission if they later upgrade).

## 6. Admin Controls

Admin page `/admin/pause-prep`:
- Edit pause-lift target date (drives countdown everywhere)
- View aspiring-provider leads list, conversion stats, drip engagement
- Toggle banner on/off site-wide

---

## Technical Details

**Schema (one migration):**
- `aspiring_providers` table — public INSERT via edge function only, SELECT for admins
- `aspiring_provider_progress` table — per-user phase/task completion (RLS: owner-only)
- Add `aspiring_provider` to `app_role` enum
- `pause_prep_config` single-row table — pause_lift_date, banner_enabled
- Storage bucket `aspiring-provider-docs` (private, owner-folder RLS)

**Edge Functions:**
- `aspiring-lead-capture` (public, honeypot + rate limit)
- `aspiring-drip-scheduler` (pg_cron, daily — sends queued nurture emails)

**Routes (lazy-loaded):**
- `/dodd-pause-prep` (public SEO landing)
- `/aspiring-signup` (auth)
- `/pause-prep` (role-gated hub)
- `/admin/pause-prep` (admin)

**Reuses existing primitives:** `PageHeader`, `getPhaseTheme('start')`, Card variants, `useJourneyCompletion`, `RoleGate`, `useAutoSEO`, `sonner`, transactional email infra.

**Navigation:** New entry under START phase for aspiring providers; hidden for other roles. Banner component lives in `ConditionalLayout`.

**Out of scope (will NOT touch):** existing EVV, Billing, Scheduling, live ops modules, current paid tier pricing.

---

## File Count Estimate

~14-18 new files, 4 existing files touched (App.tsx, ConditionalLayout, RoleGate, sidebar). Schema migration: 1.

Credit footprint: substantial — recommend keeping the plan tight to these scopes and saving polish (mock application builder, advanced analytics) for a follow-up message.
