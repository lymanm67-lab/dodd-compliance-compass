## Goal
Build two features that close the gap with Primary Solutions and Xoomia, then update the landing/comparison pages to explain why FocusOS is the better choice, whether it replaces their current tools or works alongside them.

---

## Option A: Gatekeeper / County Board Export Formatter
- New page at `/billing/county-board-export`, linked from the Billing hub.
- The user picks a date range, an individual (or all) and a county board.
- The page pulls data the app already stores: individuals, EVV visits, claims and service authorizations.
- It builds a CSV in the layout Gatekeeper and county boards expect: individual ID/UCI, Medicaid ID, service code (HCPCS + modifier), dates, units, staff and authorization number.
- Before export, it checks each row for missing Medicaid IDs, units over the authorization, overlapping visits and a missing service code. Problems show as a plain-English fix list.
- A saved-format setting remembers each county board's column order.
- Export history is stored so the user can download past packets again.

## Option B: DODD eMAR and Med Pass Tracker
- New page at `/ehr/emar`, linked from the EHR hub. Access is controlled by role: DSPs record doses, while QA leads and owners review.
- Medication orders for each individual: drug, dose, route, frequency, scheduled times, prescriber, start and end dates, and whether it is a PRN (as-needed) medication.
- Daily med-pass view: a grid of scheduled doses with Given, Refused, Held or Missed buttons, a required note when a dose is not given, and PRN reason and effect follow-up.
- DSP certification check before recording (Category 1/2/3 med-admin certification, per OAC 5123-6). An expired certification blocks recording.
- Monthly MAR printout as a PDF, plus an alert for missed or late doses.
- Errors that may need an MUI report link to the existing incident reporting.

## Landing and comparison update
- Expand `/compare/primary-solutions` into a three-way comparison (FocusOS vs Primary Solutions vs Xoomia), covering billing, county board export, EVV, eMAR, compliance and audit readiness, AI, and pricing.
- Add a "Replace or Add On" section that explains both paths: switch fully, or keep the current billing vendor and add FocusOS for compliance.
- Add a short comparison section on the home page that links to the full page. Update the SEO schema and sitemap.

---

## Technical details
- Option A: new tables `county_board_export_formats` and `county_board_exports`, each with GRANTs and RLS scoped to `user_id`. The CSV is built on the device. No outside integration (Gatekeeper has no public API).
- Option B: new tables `emar_medications` and `emar_administrations`, plus an audit trigger on administrations (HIPAA). RLS is scoped to the agency/user. Certification is checked against existing staff certification data.
- Pages use PageHeader, phase themes and Card variants, with the HIPAA gate on the eMAR page.
- Order: A, then B, then landing. Each one can be released on its own.
