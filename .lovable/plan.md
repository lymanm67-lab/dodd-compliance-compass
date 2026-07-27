## Goal

Close the three gaps that let Primary Solutions win head-to-head deals, so the new `/compare/primary-solutions` page can eventually claim parity instead of "partial".

Ordered by revenue impact per unit of effort.

---

## Phase 1 — Claims reliability (their real moat)

Today FocusOS creates claims and exports 837P, but a provider still has to get that file accepted and rework denials manually. Primary Solutions does this for them.

**Build**
- **Claim scrubber**: pre-submission validation rules (member eligibility fields, service auth vs. units billed, date/overlap conflicts, HCPCS + modifier match, provider NPI/Medicaid ID presence). Runs on every claim, blocks submission with a plain-English fix list.
- **Submission status pipeline**: extend `billing_claims` with a lifecycle (`draft → scrubbed → submitted → accepted → paid/denied → reworked`) plus a timeline of status events.
- **Denial rework queue**: a worklist grouping denials by reason code, with a one-click "correct and resubmit" that clones the claim, applies the fix, and links back to the original.
- **Aging + A/R dashboard**: claims by days outstanding, expected vs. received, top denial reasons over time.

**Deliberately out of scope for now**: a live clearinghouse connection. That needs a vendor contract (Availity/Office Ally/Change) and a trading-partner agreement. The pipeline above is designed so a clearinghouse adapter drops in later without rework.

---

## Phase 2 — County board interoperability

Gatekeeper's grip is the reason agencies stay. We cannot integrate with it directly without a partner agreement, but we can remove most of the manual pain.

**Build**
- **Structured import/export**: CSV and fixed-format import for individual rosters, service authorizations and ISP data as county boards actually export them, with a field-mapping UI that remembers each board's format.
- **Authorization reconciliation**: match imported authorizations against scheduled/billed units and flag over-utilization before it becomes a denial.
- **County board packet export**: generate the reporting packets boards request (utilization, incident summaries, outcome data) in their expected layout.
- **Partnership track**: extend the existing County Board Portal so a board can be invited into a read-only shared view of a provider's compliance status — that is the wedge that eventually earns a real data agreement.

---

## Phase 3 — Customer proof

The cheapest gap to close and the one blocking conversions on the comparison page.

**Build**
- **Case study content type**: a small admin-managed collection (agency name, provider type, county, challenge, result metrics, quote, optional logo) rendered as `/case-studies` plus individual pages.
- **Proof surfaces**: pull 3 featured case studies onto the comparison page, pricing page and home page, with `Review`/`Organization` JSON-LD so they show in search.
- **Review capture flow**: a short post-milestone prompt (after a passed mock audit or first successful claim) asking for a one-paragraph testimonial and permission to publish.

Content itself still needs you to nominate the agencies and get written permission — I can build the pipeline and draft the write-ups from real in-app data once you name them.

---

## Technical notes

- Phase 1 touches `billing_claims`, `billing_remittances` and the billing UI; needs new tables for scrub rules, claim status events and denial reason codes, all RLS-scoped to the owning agency.
- Phase 2 adds import-mapping and authorization tables plus a reconciliation job; reuses the existing County Board Portal shell.
- Phase 3 is mostly content infrastructure: one table, two routes, JSON-LD, and reuse of the existing SEO components.
- Each phase is independently shippable. Phase 3 can ship in parallel with Phase 1 since they share nothing.

---

## Suggested sequence

Phase 3 first (fast, unblocks marketing), then Phase 1 (largest competitive impact), then Phase 2.

Tell me which phase to start and I will build it.
