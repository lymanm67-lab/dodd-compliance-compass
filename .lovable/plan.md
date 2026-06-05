# DODD Provider Pause Readiness Webinar Series

**Scope: Large** — ~15 new files, 1 new DB table set, 1 storage bucket, 1 edge function, admin dashboard, email templates. Reusing existing PausePrep infrastructure where possible.

## Routes
- `/webinars/dodd-pause-readiness` — public landing + registration (lead-gen, no auth required)
- `/webinars/dodd-pause-readiness/confirmation` — post-register thank-you
- `/pause-readiness/checklist` — auth-gated readiness checklist + score + action plan
- `/pause-readiness/vault` — auth-gated compliance file organizer (uploads)
- `/admin/webinar-leads` — admin-only dashboard (AdminOnly gate)

## New Components
```
src/pages/
  WebinarPauseReadinessPage.tsx         (landing: hero, problem, opportunity, 5 modules, tools preview, registration form, final CTA, disclaimer, JSON-LD)
  WebinarPauseConfirmationPage.tsx
  PauseReadinessChecklistPage.tsx       (checklist + auto-score + action plan generator)
  PauseReadinessVaultPage.tsx           (upload + categorize documents)
  admin/WebinarLeadsAdminPage.tsx       (table, filters, stage workflow, CSV export, notes)

src/components/pauseReadiness/
  WebinarHero.tsx
  ProblemCards.tsx
  OpportunityCards.tsx
  WebinarModulesList.tsx                (5 sessions accordion)
  ReadinessToolsPreview.tsx             (4 tool cards w/ CTAs to /pause-readiness/*)
  WebinarRegistrationForm.tsx           (zod-validated, posts to edge fn)
  ReadinessChecklist.tsx                (9 categories, persists to DB)
  ReadinessScoreCard.tsx                (6 categories → % + level label)
  ActionPlanGenerator.tsx               (top 3 priorities from checklist gaps)
  ComplianceFileOrganizer.tsx           (10 doc categories, Supabase storage)
  ComplianceDisclaimer.tsx              (reused on landing + confirmation)
  LeadStageBadge.tsx                    (admin)

supabase/functions/webinar-lead-capture/index.ts   (public, rate-limited, honeypot)
```

## Database (one migration)
```
public.webinar_registrations
  id, created_at, updated_at, user_id (nullable), first_name, last_name, email,
  phone, provider_type, current_status, county, currently_certified (bool),
  planned_to_apply (bool), biggest_concern, wants_readiness_call (bool),
  lead_stage (enum: registered|attended|checklist_done|call_requested|consult_booked|proposal_sent|converted|not_ready),
  attended (bool), admin_notes, follow_up_status

public.readiness_checklist_items
  id, user_id, category, item_key, completed (bool), completed_at, notes
  UNIQUE(user_id, item_key)

public.readiness_scores
  id, user_id, documentation_pct, training_pct, compliance_pct, billing_pct,
  business_pct, growth_pct, overall_pct, level, computed_at
  UNIQUE(user_id)

public.compliance_vault_files
  id, user_id, category, file_name, file_path, mime_type, size_bytes,
  uploaded_at, notes
```
RLS: user-scoped on all three readiness tables. `webinar_registrations` inserts via edge function (service role); SELECT for `admin` role only; users can SELECT/UPDATE their own row if `user_id` matches.

GRANT pattern per project rules. All tables get update_updated_at trigger and length-validation trigger.

## Storage
- Private bucket `compliance-vault` — RLS: users can CRUD files under `${auth.uid()}/...` path prefix only.

## Email Drip (uses existing email_automations infrastructure)
Three transactional templates in `supabase/functions/_shared/transactional-email-templates/`:
- `webinar-registration-confirmation.tsx`
- `webinar-reminder.tsx`
- `webinar-followup.tsx`

Wired via `send-transactional-email` from the edge function on registration; reminder/followup scheduled via existing email_automations row (drip_step pattern already used in pausePrep).

## Admin Dashboard
- Tabs: Overview (counts by provider_type, county, status, concern, avg score, call requests) / Leads table (filterable + stage dropdown + notes) / CSV export.
- Reuses existing `RoleGate`/`AdminOnly` pattern.

## SEO
- `<Helmet>` per route with title/description as specified
- FAQ JSON-LD on landing page
- Add routes to `sitemap-content.xml`

## App.tsx
Add 5 new routes under existing `ConditionalLayout` wrapper. No layout changes.

## Design
Reuses existing FocusOS tokens (navy primary, `phaseTheme`, `Card variant="phase"`, `PageHeader`). Color-coded module icons. Mobile-first. White backgrounds, slate text per contrast rule. Sonner toasts.

## Out of scope (explicit)
- No live video/Zoom integration (assumes external webinar link stored in config)
- No payment/checkout
- No new auth roles (uses existing `admin`)
- No automated lead scoring beyond the readiness % calc

## File count
~16 new files, 2 edits (App.tsx, sitemap), 1 migration, 1 edge function, 1 bucket, 3 email templates.

Ready to build on approval.