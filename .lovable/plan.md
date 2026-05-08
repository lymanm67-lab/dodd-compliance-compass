
# Agency-Paid DODD Compliance Training — Build Plan

Heads up: this is a large build. Toggling **Plan Mode** before approving keeps credit usage predictable. Below is the full scope broken into 3 shippable phases so we can pause/adjust between phases instead of building blind.

---

## Phase 1 — Public Landing Page (`/dodd-compliance-training`)

Single SEO-optimized marketing page covering all 16 content sections you provided.

Sections built:
1. Hero (headline, subheadline, dual CTA, Dr. Lyman trust line)
2. Problem (7 pain points)
3. Solution
4. Service cards (6 services with icons + CTAs that scroll to lead form)
5. Three-step process (Assess → Train → Implement)
6. Who this IS for (checkmarks)
7. Who this is NOT for
8. Deliverables
9. Certificate disclaimer
10. Pricing (3 tiers, no Stripe yet — CTAs scroll to form)
11. Lead capture form (all 13 fields, posts to existing `consultation-request` edge function)
12. Final CTA section
13. Persistent compliance disclaimer banner repeated near hero, after services, and in footer of page

Design:
- Deep navy + gold + white using existing semantic tokens (no hardcoded colors)
- Uses `<PageHeader />`, `getPhaseTheme()`, `<Card variant>`, `colorMap` per project memory
- `framer-motion` section reveals
- `useAutoSEO` for title/description/canonical + JSON-LD Service schema
- Public route, no auth required, registered in `App.tsx` via `ConditionalLayout`

Files:
- `src/pages/DODDComplianceTrainingPage.tsx` (main page)
- `src/components/dodd-training/` — `HeroSection`, `ServiceCards`, `PricingCards`, `LeadCaptureForm`, `ComplianceDisclaimer` (split for readability)
- `src/App.tsx` — add lazy route
- `public/sitemap-main.xml` — add URL

Lead form: extends existing `consultation-request` edge function payload via `metadata` jsonb (no new edge function, no schema change). All 13 fields submitted; `source: "dodd_training"` for filtering.

---

## Phase 2 — Admin Inquiry Dashboard

Admin-only page at `/admin/dodd-training-inquiries` (gated with `<RoleGate allowed={["admin"]}>`).

Features:
- Table of all inquiries where `source = 'dodd_training'`
- Status pipeline tags: New Inquiry → Consultation Scheduled → Proposal Sent → Training Scheduled → Training Completed → Certificate Issued → Follow-Up Needed → Converted to Monthly Support → Closed
- Inline status update, notes field, follow-up date
- Filter by status, search by agency name
- Tracks: agency, contact, service requested, consultation status, proposal status, training date/type, # participants, payment status, certificate issued, follow-up needed, FocusOS onboarding status, notes, signed agreement status

Schema (one migration):
- `dodd_training_inquiries` table with all admin tracking columns + FK link to original `consultation_requests` row
- Storage bucket `dodd-training-docs` (private) for uploaded proposals/agreements/certificates
- RLS: admin-only read/write via `has_role(auth.uid(), 'admin')`
- Length validation trigger per project memory

Files:
- migration (new table + bucket + RLS + trigger)
- `src/pages/admin/DODDTrainingInquiriesPage.tsx`
- `src/components/dodd-training/admin/InquiryTable.tsx`, `InquiryDetailDrawer.tsx`, `StatusPill.tsx`
- `src/App.tsx` route

---

## Phase 3 — Agency Client Portal

Agency-scoped portal at `/dodd-training/portal` (auth-required).

Features per agency:
- Scheduled trainings list
- Training materials (download)
- Certificates (download)
- Attendance records
- Compliance checklists
- Assigned action items (mark complete)
- FocusOS onboarding step tracker
- Uploaded documents
- Monthly support notes
- Next meeting date

Schema (one migration):
- `dodd_training_agencies` (id, owner_user_id, agency_name, …) — membership of portal
- `dodd_training_sessions` (agency_id, title, scheduled_at, type, materials_path, certificate_path, attendance_json)
- `dodd_training_action_items` (agency_id, title, due_date, completed_at, assigned_to)
- `dodd_training_onboarding_steps` (agency_id, step_key, status, completed_at)
- `dodd_training_documents` (agency_id, name, storage_path, uploaded_by)
- `dodd_training_notes` (agency_id, body, author_user_id, visible_to_agency bool)
- RLS: agency members can SELECT only rows where `agency_id` matches one they belong to (via `dodd_training_agency_members` join + security-definer helper to avoid recursion); admins full access
- Reuses `dodd-training-docs` bucket with per-agency folder pathing

Files:
- migration (5 tables + members table + helper function + RLS + bucket policies)
- `src/pages/dodd-training/PortalDashboardPage.tsx`
- `src/components/dodd-training/portal/` — `SessionsList`, `ActionItems`, `DocumentsList`, `OnboardingTracker`, `NotesFeed`
- `src/hooks/useDODDTrainingPortal.ts`
- `src/App.tsx` route gated by auth

---

## Compliance disclaimer

The exact disclaimer text you provided will appear in:
- A persistent strip directly under the hero
- A standalone box right above the lead form
- The certificate disclaimer section (verbatim)
- Footer of the landing page
- Inside the agency portal header

---

## What's intentionally NOT in this build

- No Stripe checkout on pricing cards (CTAs scroll to lead form). Add later if you want one-click purchase.
- No automated certificate PDF generator. Phase 2 admin can mark "Certificate Issued" and upload a file. Generator can be a follow-up.
- No email automations beyond what `consultation-request` already does. Can wire transactional emails later.

---

## Recommended order

I'll build **Phase 1 first**, hand it to you to review, then proceed to Phase 2 and Phase 3 only after you confirm Phase 1 looks right. This keeps credit spend tight and lets you redirect if the visual direction needs tweaks.

Reply **"go"** to start Phase 1, or tell me to adjust scope first.
