# #9 Affiliate → Stripe Connect Express, #10 Payroll, #11 Analytics

## What exists (reused, not rebuilt)
- `affiliate_profiles` — already has `stripe_connect_account_id`, `stripe_onboarding_complete`, `commission_rate`, `min_payout_threshold`
- `affiliate_commissions`, `referral_tracking`
- `evv_visits` — has `actual_clock_in/out`, `caregiver_id`, `billing_status`
- `employee_time_clock` — per-user clock in/out
- `employee_pay_stubs` — period_start/end, gross, net, deductions JSONB, pdf_url
- `STRIPE_SECRET_KEY` secret already configured

## What's new

### Schema (1 migration)
- `employee_timesheet_entries` — `user_id` (owner), `employee_user_id`, `work_date`, `hours`, `entry_type` (`evv_visit` | `manual` | `pto`), `evv_visit_id` (nullable FK), `description`, `status` (`draft` | `submitted` | `approved` | `rejected`), `approved_by`, `approved_at`, `rejection_reason`, `hourly_rate_snapshot`
- `payroll_runs` — `user_id`, `period_start`, `period_end`, `status` (`draft` | `processed` | `paid`), `total_gross`, `total_net`, `employee_count`, `processed_at`
- `payroll_run_items` — `run_id` FK, `employee_user_id`, `total_hours`, `regular_hours`, `overtime_hours`, `gross`, `deductions` JSONB, `net`, `pay_stub_id` FK
- Add to `employee_profiles`: `hourly_rate`, `overtime_eligible`, `pay_frequency` (`weekly`|`biweekly`|`semimonthly`|`monthly`)
- RLS: owner of agency manages; employees see only their own rows
- Length/enum validation triggers per project rules

### Edge functions (2 new)
- **`affiliate-stripe-connect`** — JWT-validated. Actions:
  - `create_account_link` → calls `stripe.accounts.create({ type: 'express' })`, stores `stripe_connect_account_id`, returns `accounts.createLink` URL
  - `refresh_status` → calls `accounts.retrieve`, updates `stripe_onboarding_complete` from `details_submitted && payouts_enabled`
- **`process-payroll-run`** — JWT-validated. Takes `period_start/end`. Aggregates approved timesheet entries per employee → calculates regular vs OT (>40/wk) → applies `hourly_rate` → simple deductions (default 7.65% FICA, configurable) → inserts `payroll_runs` + `payroll_run_items` + `employee_pay_stubs` rows in one transaction. Returns summary. (No real ACH — Stripe payout is manual via existing rails.)

### Hooks
- `useStripeConnect.ts` — wraps the `affiliate-stripe-connect` invocations + react-query cache
- `useTimesheetEntries.ts` — list/create/submit/approve/reject mutations; "Pull from EVV" helper that bulk-inserts entries from `evv_visits` where caregiver_user_id matches
- `usePayrollRuns.ts` — list runs, create draft, finalize run (calls edge function)
- `useAgencyAnalytics.ts` — server-side aggregations via parallel queries (revenue from `billing_claims`, hours from `evv_visits` + `timesheet_entries`, MUI rate, license expiry health, audit score from existing snapshot tables, employee utilization)
- `useProgressAnalytics.ts` — per-individual outcome trend lines from `care_plan_goals` / `ehr_progress_notes` over time

### Pages & UI
- **AffiliateDashboardPage** — remove existing static "Stripe Connect coming soon" banner, replace with live status card: "Connect Payouts" button when `!stripe_connect_account_id`, "Continue Setup" when account exists but not onboarded, green "Payouts enabled" when complete. Refresh button polls status.
- **PayrollHubPage** (`/payroll-hub`) — 3 tabs:
  - **Timesheets**: weekly grid per employee, "Pull EVV hours" button per week, submit/approve buttons, status badges
  - **Run Payroll**: pick period → preview table (employee × hours × rate × gross × deductions × net) → confirm → generates pay stubs
  - **History**: list of past runs with drill-in
- **AgencyAnalyticsPage** (`/analytics`) — 6-card KPI grid (Revenue MTD, Billable Hours, Utilization %, MUI Rate 30d, License Health, Audit-Readiness Score) + recharts line for revenue trend + employee leaderboard
- **ProgressAnalyticsPage** (`/progress-analytics`) — individual selector → goal completion trend, progress note frequency, milestone achievements over time

### Routing & nav
- App.tsx: add 3 lazy routes (`/payroll-hub`, `/analytics`, `/progress-analytics`)
- Sidebar: nest Payroll Hub under **SUSTAIN**; nest both analytics pages under a new **Analytics** group at top level

### Visual conventions (per project rules)
- All pages use `<PageHeader />`, `getPhaseTheme()`, `<Card variant phase>`, semantic tokens
- `AuthLoadingState` / `useDataFetch` for all queries
- `sonner` for toasts; `framer-motion` for KPI card stagger

## Out of scope (explicit)
- Real ACH/direct deposit (Stripe payout for affiliates is via Stripe-hosted dashboard only; employee pay is stub generation, not money movement)
- Tax filing / W-2 generation
- Standard Stripe Connect (Express only per your choice)
- Background payroll cron (manual "Run Payroll" trigger only)

## Estimated touch list
~22 files: 1 migration, 2 edge functions, 5 hooks, 4 pages, 3-4 components (TimesheetGrid, PayrollPreview, KPICard, GoalTrendChart), App.tsx, sidebar config

## Order of implementation
1. Migration (timesheets, payroll_runs, payroll_run_items, employee_profiles columns)
2. Stripe Connect edge fn + hook + AffiliateDashboard rewire
3. Timesheet UI (no payroll yet)
4. Payroll run edge fn + UI
5. Agency Analytics page
6. Progress Analytics page

Implement plan to proceed.