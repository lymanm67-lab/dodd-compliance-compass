# Phase 1 — Critical Fakes Cleanup

**Scope:** Only the Critical Fakes from the last audit. Rule: **Hide if zero real data writes**, **Banner ("Preview – data not saved") if partial**, leave alone if real.

## Re-scan results

I checked each Critical feature against (a) its backing table's row count across all users, (b) whether the UI actually writes to it, and (c) whether it's wired to a real edge function vs. mock state.

| # | Feature | Route | Backing table (rows) | Real writes from UI? | Verdict | Action |
|---|---------|-------|----------------------|----------------------|---------|--------|
| 1 | Employee Scheduler | `/employee-scheduler` | `schedule_shifts` (0) + `schedule_shift_templates` (real) | Yes (just wired this session) | **Real (new)** | Leave — add small "Beta" pill only |
| 2 | 837P Billing / Claims | `/billing-suite` claims tab | `billing_claims` (0) | No — UI generates client-side, no insert | **Partial** | **Banner** "Preview – claims not submitted" |
| 3 | EVV Visits | `/evv` | `evv_visits` (30, real RLS, used elsewhere) | Yes | **Real** | Leave |
| 4 | Payroll Integration (QuickBooks/Gusto) | `/payroll-integration` | `payroll_connections` (0), no OAuth tokens stored | No — OAuth flow not connected | **Fake** | **Hide** from sidebar |
| 5 | MCO Manager | `/billing-suite` MCO tab | `billing_mco_contracts` (0), `mco_credentialing` (6) | Credentialing yes, contracts no | **Partial** | **Banner** on Contracts sub-tab only |
| 6 | OASIS Clinical (Home Health) | `/oasis-clinical` | No table — pure UI form | No persistence | **Fake** | **Hide** from sidebar (keep route for direct link) |
| 7 | Multi-Location | `/multi-location` | `agency_locations` (0) | Read-only list, no add/edit wired | **Fake** | **Hide** from sidebar |
| 8 | Public / Developer APIs | `/marketplace` API section | None | No keys issued, no endpoint | **Fake** | **Hide** that section |
| 9 | SOC 2 / Trust Center | `/trust-center` | `soc2_test_runs` (0) | PDF generation works; no test runs logged | **Partial** | **Banner** "Preview – evidence not yet collected" |
| 10 | Affiliate Payouts | `/affiliate` payouts tab | `affiliate_commissions` (0), no Stripe Connect payout call | No payout endpoint | **Partial** | **Banner** "Preview – payouts not yet processed" on payouts tab only |

## What I'll build

### 1. Shared `<PreviewBanner />` component
- `src/components/common/PreviewBanner.tsx`
- Amber background, `AlertTriangle` icon, semantic tokens only.
- Props: `message?: string` (default: "Preview – data not saved"), `variant?: "amber" | "blue"`.
- Sticky-top inside the page container, dismissible per-session via `sessionStorage`.

### 2. Banner placements (4 spots)
- `src/pages/BillingSuitePage.tsx` → above Claims tab content.
- `src/components/billing/MCOManager.tsx` → above Contracts sub-tab.
- `src/pages/TrustCenterEditorPage.tsx` → top of page.
- `src/pages/AffiliateDashboard.tsx` (or equivalent) → above Payouts tab.

### 3. Sidebar removals (4 items)
Edit `src/components/AppSidebar.tsx`, `src/components/MobileBottomNav.tsx`, `src/config/navigation.ts`, and `src/config/providerNavMapping.ts` to drop:
- Payroll Integration
- OASIS Clinical
- Multi-Location
- Public APIs section in Marketplace

Routes stay registered in `App.tsx` so existing deep links don't 404, but they no longer appear in nav.

### 4. Scheduler "Beta" pill
Tiny `Badge` next to the title in `AdvancedScheduler.tsx`. No banner needed since writes are real.

## Out of scope (deferred to Phase 2/3)
- Actually wiring Payroll OAuth, OASIS persistence, Multi-Location CRUD, Public APIs, SOC 2 evidence collection, affiliate Stripe payouts. Those are real build work, not Phase 1.
- No DB migrations. No edge function changes.

## Files touched (estimate)
- **New:** 1 (`PreviewBanner.tsx`)
- **Edited:** ~7 (4 banner pages + sidebar + mobile nav + nav config)

Medium-sized change, all frontend, no backend risk.
