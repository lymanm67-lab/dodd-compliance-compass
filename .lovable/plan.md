# "Coming Soon" → Real Features — Full Map

Goal: replace every "coming soon" / toast-only surface with a working feature OR an honest, intentional handoff. Each item below has scope, sub-tasks, dependencies, and an effort tag (S / M / L). Nothing is built until you approve item-by-item.

---

## 1. Consultant template downloads — **S**
**Current:** Buttons fire `toast.info("Coming soon")` on the consultant hub.
**Build:**
- Generate real PDF/DOCX for each template (proposal, SOW, engagement letter, compliance checklist, intake form) using `jspdf` (already in deps).
- Branded with FocusOS header + agency name from profile.
- Wire each "Download" button to the generator.
**Files:** `src/pages/ConsultantHubPage.tsx`, new `src/lib/consultantTemplates/*.ts`.
**Decision needed:** which 5–8 templates exactly? (I'll propose a list before building.)

---

## 2. Sales CRM — **M**
**Current:** Stub page, no persistence.
**Build:**
- Table: `crm_deals` (title, contact_name, contact_email, stage, value, probability, owner_id, expected_close, notes).
- Kanban UI: 5 stages (Lead → Qualified → Proposal → Won / Lost). Drag-to-move via dnd-kit (already in deps).
- Deal detail drawer with notes timeline.
- RLS: deals scoped to owner_id + team members.
**Files:** new `src/pages/SalesCrmPage.tsx`, `src/components/crm/*`, migration.
**Decision needed:** single-pipeline or multi-pipeline? Single is simpler and matches agency use case.

---

## 3. QuickBooks sync — **L**
**Current:** Memory says architecture exists (`mem://technical/payroll/integration-architecture`); needs verification.
**Build:**
- Verify existing OAuth tables (`payroll_integrations`) and edge function.
- Build `quickbooks-sync` edge function: pull invoices, customers, expenses; push journal entries from payroll runs.
- Sync status UI on Billing page.
- Token refresh cron.
**Risk:** QuickBooks sandbox setup, OAuth callback URL must match — needs your QB developer account.
**Decision needed:** sync direction — read-only (QB → app), write-only (app → QB), or two-way?

---

## 4. Video trim — **M**
**Current:** Studio Agent has trim UI placeholder.
**Build:**
- Trim controls (start/end sliders) over `<video>` preview in Studio Agent.
- Edge function calls Shotstack API (`SHOTSTACK_API_KEY` already configured) with clip + trim range.
- Poll render status, surface downloadable result in `video-assets` bucket.
**Files:** `src/pages/StudioAgentPage.tsx`, new `supabase/functions/shotstack-trim/index.ts`.
**Decision needed:** trim only, or also concatenate multiple clips? Trim-only is the small build.

---

## 5. Vendor partners — **S/M**
**Current:** "Coming soon" tile on operations / consultant hub.
**Build:**
- Table: `vendor_partners` (name, category, description, website, contact_email, logo_url, featured, status).
- Public directory page with category filter + search.
- Seed 15–25 real Ohio DD/HCBS vendor partners (insurance, payroll, EVV, training, etc.).
- Admin CRUD at `/admin/vendors`.
**Decision needed:** vendor list — do you want to provide the seed list, or have me draft one for your review?

---

## 6. Multi-state — **S (verification + cleanup)**
**Current:** Memory `mem://features/compliance/multi-state-regulatory-hub` says 6-state hub is built. Need to verify it's actually wired and remove any leftover "coming soon" copy.
**Build:**
- Audit `MultiStateRegulatoryHub` for missing routes/data.
- Remove "coming soon" badges if data is real.
- If data is stubbed, populate the 5 non-Ohio states' MCO contacts + regulatory deadlines.
**Decision needed:** none — I'll audit first, then ask if real work is required.

---

## 7. Training courses — **L** (or **S** if external)
**Current:** Empty / "coming soon" on `/training`.
**Two paths:**
- **A (small):** External LMS handoff — link to MyLearning / Relias with SSO-style deep links + completion tracking via webhook.
- **B (large):** Build native LMS — `courses`, `modules`, `lessons`, `enrollments`, `progress` tables; video player; quizzes; certificates. Multi-week build.
**Decision needed:** A or B. Strongly recommend A for credit discipline; B is a separate full project.

---

## 8. Blog — **M**
**Current:** Linked in nav but route returns "coming soon".
**Build:**
- Tables: `blog_posts` (slug, title, excerpt, body_mdx, hero_image, author_id, status, published_at, tags[]), `blog_comments` (optional).
- Admin editor at `/admin/blog` with mdx + image upload.
- Public list at `/blog`, detail at `/blog/:slug`.
- SEO: JSON-LD Article schema, RSS feed, sitemap entry.
- 2–3 seed posts so it doesn't launch empty.
**Decision needed:** comments on/off; mdx editor (rich) or markdown textarea (simpler).

---

## 9. Studio Agent — **S (clarification)**
**Current:** Says "coming soon" but per `mem://features/studio-agent/multimedia-production-suite` it's an intentional InVideo.ai handoff.
**Build:**
- Replace "coming soon" copy with "Open in InVideo.ai →" CTA + explanation that complex editing happens in the partner tool.
- Add the trim feature from item #4 as the in-app capability so it's not empty.
**Decision needed:** none — just copy + link.

---

## Recommended build order (by ROI per credit)

1. **#9 Studio Agent copy** — 5 min, removes misleading text immediately.
2. **#6 Multi-state audit** — verify, likely just copy cleanup.
3. **#1 Consultant templates** — high user value, small build.
4. **#5 Vendor partners** — quick win once seed list decided.
5. **#8 Blog** — SEO value, isolated scope.
6. **#2 Sales CRM** — agency-side feature, medium build.
7. **#4 Video trim** — depends on #9 cleanup.
8. **#7 Training (Path A)** — only if external LMS chosen.
9. **#3 QuickBooks** — biggest risk, do last.

---

## What I need from you before building

Per credit discipline, I will NOT start any of these until you:
1. Pick which items to greenlight (any subset of 1–9).
2. Answer the per-item "Decision needed" questions above.
3. Confirm order (mine above, or your own).

Each greenlit item ships as its own change so credits stay scoped.