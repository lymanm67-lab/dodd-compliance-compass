# 15-Day Trial Onboarding Email — Pathway-Aligned

A single branded onboarding email sent right after a new trial signup. **The email IS the kickoff** (live kickoff calls are paid-plan only). It mirrors the in-app **Start Here: Your Pathway to Success** flow and points users into the real screens they need during the 15 days.

## Subject
"Your 15-day FocusOS™ trial — your Pathway to Success, day by day"

## Email Sections

1. **Hero** — agency name + "15 days starts now" + **[Sign in to FocusOS]** magic-link button
2. **Hero video thumbnail** (clickable → 10s MP4 dashboard tour in Supabase Storage)
3. **Start Here checklist** (mirrors the in-app Pathway to Success)
   - Sign in via magic link
   - Complete HIPAA acknowledgment gate
   - **Complete the Compliance Snapshot** (the missing step the user flagged) → `/get-started` — sets the baseline for the 15-day plan
   - Finish Agency Profile setup
   - Invite your team from the Team page

4. **15-Day Pathway-Aligned Game Plan** (each day-block has its own AI illustration + concrete steps with the exact menu/route)

   - **Days 1–2 — Foundation**
     - Compliance Snapshot (`/get-started`)
     - HIPAA gate + Agency Profile
     - Learn → **Cinematic Demos** (`/learn` → Cinematic Demos tab)

   - **Days 3–4 — Learn the Platform**
     - Learn → **Onboarding** (`/learn` → Onboarding)
     - Learn → **Role Walkthroughs** (`/learn` → Walkthroughs) — pick Owner/QA/DSP track
     - Learn → **Knowledge: Waiver Levels Guide** (`/learn` → Knowledge)

   - **Days 5–7 — Team & Hiring**
     - Invite employees via Team page (owner only, unlimited trial seats)
     - **HR Hub → Employee Records** — add staff, credentials, training matrix
     - Org chart + role assignments (owner, qa_lead, dsp, admin)
     - Open hiring pipeline in HR Hub

   - **Days 8–10 — Compliance & Reporting Cadence**
     - **Reporting Calendar** — review what's due this month, set reminders
     - Run a **Mock Audit** + export branded Compliance PDF
     - Complete a form from the Forms Library

   - **Days 11–13 — Daily Operations & Logs**
     - **Employee Portal → Time Clock** (Clock In/Out from mobile bottom tab)
     - **EVV** — capture electronic visit verification at point of service
     - **HPC log** — Homemaker Personal Care daily notes
     - **NMT log** — Non-Medical Transportation trip log (mileage, pickup/drop)
     - **MUI/UI Incident Reporting** — file an incident, route for QA review

   - **Days 14–15 — Billing & Conversion**
     - 837P Billing + Waiver Billing review
     - Review denial-prevention alerts
     - Convert to paid Enterprise via Team page (unlocks kickoff call + admin tools)

5. **Self-serve help** — FLO AI assistant, Help Center, Community Forum. Single line: *"Live onboarding calls are included with paid Enterprise plans."*
6. **Trial countdown footer** — "X days left · Upgrade anytime" with **[Open your workspace]** magic-link

All CTAs use the recipient's magic link so they land authenticated. **No Calendly link.**

## Assets (auto-generated once, reused for every send)

Uploaded to a public `email-assets` Supabase Storage bucket; URLs baked into the template.

- 1 hero illustration (1200×600) — "FocusOS dashboard overview"
- 6 day-block illustrations (600×400) — Foundation · Learn · Team & Hiring · Compliance/Reporting · Daily Logs · Billing & Conversion
- 1 hero video (10s, 1080p, MP4) — animated dashboard tour
- 1 still poster frame (JPG) as the clickable email thumbnail

## Technical Details

**Files**
```text
NEW  supabase/functions/_shared/transactional-email-templates/trial-onboarding.tsx
EDIT supabase/functions/_shared/transactional-email-templates/registry.ts
EDIT supabase/functions/start-enterprise-trial/index.ts   (swap inline Resend → invoke send-transactional-email; remove Calendly line; idempotencyKey: 'trial-onboarding-${trial.id}')
NEW  scripts/generate-trial-onboarding-assets.ts          (one-time imagegen ×7 + videogen ×1, uploads via storage_upload)
NEW  migration: create public email-assets bucket + public-read policy if missing
```

**Trigger** — `start-enterprise-trial` invokes `send-transactional-email` with templateName `'trial-onboarding'`, templateData `{ full_name, agency_name, magic_link, sign_in_url, trial_end_date }`. Internal CC notification to `lymanm67@gmail.com` + `info@focuseddriven.com` sent as a separate plain notification.

**Prereqs (agent-handled silently)** — verify email domain, run `setup_email_infra` if needed, run `scaffold_transactional_email` if needed, deploy edge functions.

## Out of scope
- Multi-email drip (day 1/8/14 reminders already exist in `expire-trials`)
- Per-recipient personalized images, A/B subject testing
- In-app onboarding tour changes
- Any live kickoff call (paid plans only)
