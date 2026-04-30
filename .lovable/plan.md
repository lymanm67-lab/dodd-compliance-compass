
# Integrations & Exports Page + HIPAA Trust Badge

Combines the **Tiny** trust-badge work and the **Medium** integrations page into one shipment. Skips the Large export-generator build (separate request).

## What gets built

### 1. `<HIPAATrustBadge />` — reusable trust signal
Small inline component: lock icon + text "HIPAA-Compliant • 256-bit AES • Audit Logged", with optional `variant` prop (`inline` | `card` | `footer`) and a tooltip linking to `/security-compliance`.

Drop-in locations:
- POC Builder wizard (top of wizard, above stepper)
- EHR page header
- Incident Reporting page header
- Pricing page (above plan cards)
- Auth page (below signup form)

### 2. `/integrations` page — Integrations & Exports hub

Single page (`IntegrationsPage.tsx`) with three sections:

**Hero / framing block**
Headline: *"FocusOS is the system of record that feeds ARC, MARS & PAWS."*
Sub: One-paragraph honest explainer (no two-way sync exists; we generate upload-ready files and reconciliation reports).

**Integrations grid** — one card per system with status badge, what we export, and upload workflow link:

| System | Status | What we export |
|---|---|---|
| MARS (Medicaid billing) | Export Ready | 837P-formatted CSV, claims reconciliation report |
| ARC (Provider portal) | Export Ready | Roster CSV, training matrix PDF |
| PAWS (Incident reporting) | Manual Pre-fill | MUI/UI report PDF formatted to PAWS field order |
| Gatekeeper (Background checks) | Roadmap | Q2 2026 |
| ImagineIS (ISP/Service plans) | Manual Pre-fill | ISP service summary PDF |
| BIS (Behavior support) | Roadmap | Q2 2026 |
| Medicaid MITS | Export Ready | 837P claim file, EVV reconciliation |
| EVV Aggregator (Sandata/HHAeXchange) | Export Ready | Visit log CSV |

Status badges color-coded via `colorMap`:
- Export Ready → green
- Manual Pre-fill → amber
- Roadmap → slate

Each card: icon, system name, what it does (one line), status badge, "What we export" bullet list, "View workflow" link (anchors to a workflow modal/section — placeholder content for now).

**FAQ section** — `<ObjectionFAQ>`-style accordion answering the two objections head-on:
1. "Does FocusOS integrate directly with MARS/ARC/PAWS?" → honest no-API answer
2. "Is my client PHI safe? Are you HIPAA-compliant?" → links to `/security-compliance` + lists the 6 safeguards
3. "Do I have to enter data twice?" → no, exports auto-generate from FocusOS data
4. "What if a state portal changes its upload format?" → we maintain templates, push updates
5. "Can I get a Business Associate Agreement (BAA)?" → yes, contact info@focuseddriven.com

**Bottom CTA** — "Talk to us about your portal stack" → mailto or `/scheduling`.

### 3. Wire-in
- Add lazy route `/integrations` in `src/App.tsx`
- Add nav entry under SUSTAIN phase (Compliance Hub or sidebar)
- Cross-link from `/security-compliance` page footer → "See portal integrations"
- Cross-link from `/integrations` FAQ → `/security-compliance`

## Files (~6 new, 5 edited)

**New**
- `src/components/shared/HIPAATrustBadge.tsx`
- `src/pages/IntegrationsPage.tsx`
- `src/components/integrations/IntegrationCard.tsx`
- `src/components/integrations/IntegrationsGrid.tsx`
- `src/components/integrations/IntegrationsFAQ.tsx`
- `src/data/integrationsCatalog.ts` (system metadata)

**Edited**
- `src/App.tsx` — add lazy route
- `src/pages/POCBuilderPage.tsx` — drop in `<HIPAATrustBadge />`
- `src/pages/EHRPage.tsx` — drop in badge
- `src/pages/IncidentReportingPage.tsx` — drop in badge
- `src/pages/PricingPage.tsx` — drop in badge
- (sidebar/nav config — locate during build)

## Out of scope (explicitly deferred)
- Building actual MARS/ARC/PAWS export generators (Large — separate request)
- Reconciliation dashboard (Large)
- Browser extension for portal pre-fill (Large)
- BAA template PDF (separate ask)

## Technical notes
- Follow existing landing-page composition pattern (`SecurityPrivacyBlock`, `ObjectionFAQ`)
- Use `colorMap` gradients for status badges, `framer-motion` for card stagger
- Page wrapped by `ConditionalLayout` — no `<AppHeader />` import
- Add `useAutoSEO` for `/integrations` canonical
- Mobile: grid collapses to single column, badges stay visible

Approve and I'll build it end-to-end in one shot.
