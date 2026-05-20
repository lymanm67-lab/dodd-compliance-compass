# AI Assist for Annual Forms + County Board Template Scan

## Recommendation for Calendar Source

**Hybrid: curated seed (rules) + DODD scan (additions only).**

Why this beats both options you listed:
- Pure curated drifts out of date when DODD adds a new annual obligation.
- Pure live-scan is noisy — DODD posts hundreds of memos, most aren't recurring annual forms.
- Hybrid = the 15 known recurring forms are always correct (hand-maintained seed), and the existing `dodd-monitor` edge function flags any *new* memo that matches annual-form keywords ("annual report due", "yearly submission", "calendar year") as a "Suggested addition" for you to one-click approve into the calendar.

## What gets built

### 1. County Board template registry (new table + seeder)
- New table `county_board_form_templates`: county_name, county_slug, form_type (`mui_annual`, `ui_trend`, `provider_oversight`, etc.), schema (jsonb of fields), submission_email, submission_url, source_url, last_verified_at.
- One-time Firecrawl scan edge function (`county-form-scanner`) that crawls the top 15 county DD board sites (Summit, Cuyahoga, Franklin, Hamilton, Montgomery, Lucas, Stark, Butler, Lorain, Mahoning, Lake, Warren, Clermont, Delaware, Greene) for "annual MUI report" / "provider annual report" PDFs, extracts field schema with Gemini, writes to the registry.
- Counties without a published form fall back to a **generic Summit-style template**.

### 2. County dropdown on `/county-board-report`
- Replace hardcoded "Summit DD" with `<Select>` listing all 88 counties (favorites pinned via existing `useFavoriteCountyBoards`).
- On change → reload form schema from `county_board_form_templates`, update branding (county name/logo on PDF), update submission email.

### 3. Annual Compliance Calendar upgrade (`/reporting-calendar`)
- New table `annual_compliance_forms`: form_key, title, description, frequency, due_month/due_day, applies_to (provider types), source_url, ai_assist_enabled, template_ref.
- Seed ~15 forms: MUI Annual, UI Trend Analysis, Provider Compliance Review, DSP Wage Survey (CY), OISC Annual, OTS Annual, EVV Attestation, Workers Comp True-Up, Liability Renewal, 1099/W-2 distribution, Background Check Renewals, CPR/First Aid recerts (annual cohort), Vehicle Inspection (annual), HIPAA Risk Assessment, Annual Policy Review.
- Each calendar row gets a **"AI Assist →"** button that opens the form pre-filled.

### 4. AI Assist edge function (`annual-form-ai-assist`)
- Input: `{ form_key, county_slug?, year }`
- Pulls relevant agency data: incidents → mui_incidents, employees → for DSP wage, time_clock → for OISC, etc.
- Calls Lovable AI (`google/gemini-3-flash-preview`) with the form's schema + agency data → returns pre-filled JSON for every textarea field (trends, action plans, narratives, high-frequency individual summaries).
- Returns confidence per field + "Edit before submit" flag. User always reviews.

### 5. DODD auto-discovery (additive)
- Extend `dodd-monitor` to flag memos matching `/annual.{0,30}(report|submission|due|filing)/i` → writes to `annual_compliance_forms` with `status='suggested'`.
- Admin UI on `/reporting-calendar` shows "Suggested forms from DODD (2)" banner → click to approve/dismiss.

## Files / scope

**New:**
- Migration: `county_board_form_templates`, `annual_compliance_forms` tables + RLS + seed inserts
- Edge function: `supabase/functions/annual-form-ai-assist/index.ts`
- Edge function: `supabase/functions/county-form-scanner/index.ts` (one-shot Firecrawl)
- Component: `src/components/county-board/CountySelector.tsx`
- Component: `src/components/calendar/AIAssistButton.tsx`
- Component: `src/components/calendar/SuggestedFormsBanner.tsx`

**Edited:**
- `src/pages/CountyBoardAnnualReportPage.tsx` — add county dropdown + load template from DB
- `src/pages/ReportingCalendarPage.tsx` — switch from static list to DB-backed, add AI Assist buttons
- `supabase/functions/dodd-monitor/index.ts` — annual-form keyword detection

## Out of scope (do later)
- Auto-submitting forms to county boards (still PDF + mailto)
- AI for non-annual recurring forms (monthly/quarterly) — only annual for v1
- The other 73 counties — generic template covers them; specific scrape on demand

## Effort
Medium. ~3-4 build cycles. Firecrawl scan runs once (≈15 page-loads).

## Open question
Confirm the **15 county list** above, or swap any out for counties you actually work with?
