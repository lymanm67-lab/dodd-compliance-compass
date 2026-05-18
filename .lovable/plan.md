
# Plan: 3 Vanta-Style Features for FocusOS

Ship in **3 phases**, one feature per phase. Each phase is independently shippable so you can pause/test between them.

---

## Phase 1 — Integration-Based Evidence Auto-Collection

**Goal:** Stop providers from manually re-uploading the same proof files. FocusOS pulls evidence from connected systems and tags it to OAC/HIPAA/SOC2 controls automatically.

### What gets built
- **Page:** `/evidence` — Evidence Library hub with 3 tabs: *Sources* (connected systems), *Evidence* (collected items + control mapping), *Runs* (sync history).
- **Connectors used (already available):** Google Drive, Microsoft OneDrive, AWS S3, Gmail (training receipts), QuickBooks/Gusto (already wired for payroll), and a generic "Manual Upload" fallback.
- **Edge function:** `evidence-collector` — runs per source, lists new files since `last_synced_at`, stores metadata + signed-URL reference, runs Gemini-flash classification to suggest control mapping (e.g., "DSP training certificate" → OAC 5123-2-09).
- **Cron:** Daily 6 AM ET sweep across all active sources.
- **Tagging UI:** One-click approve/reassign AI-suggested control mapping.

### Database
- `evidence_sources` (user_id, connector_type, config jsonb, last_synced_at, status)
- `evidence_items` (source_id, external_id, file_name, mime, size, captured_at, control_ids[], ai_suggested_controls[], status, signed_url_cache)
- `evidence_runs` (source_id, started_at, finished_at, items_added, status, error)
- All RLS scoped to `user_id`; length + status validation triggers.

### Out of scope (Phase 1)
- Two-way sync back to source systems (Vanta doesn't either).
- Auto-remediation when evidence is missing — just flag it.

---

## Phase 2 — Public Trust Center per Provider

**Goal:** Each agency gets a public page (`focusosapp.com/trust/:slug`) they can share with county boards, MCOs, and families — instant credibility instead of emailing PDFs.

### What gets built
- **Public route:** `/trust/:slug` (no auth, indexed) — shows agency logo, certifications, HIPAA/BAA status, SOC 2 progress %, MUI rate, last site visit score, downloadable public docs (W-9, BAA template, COI), "Request access to private docs" CTA.
- **Admin editor:** `/settings/trust-center` — toggle sections on/off, set slug, upload logo, add custom sections (Markdown), choose what's public vs gated.
- **Auto-pulled data:** HIPAA acknowledgment date, SOC 2 test run pass rate, MUI count last 12 mo, site visit results — pulled live from existing tables, never stale.
- **Edge function:** `trust-center-public` — read-only proxy that returns only opted-in fields (no PHI leak).
- **Trust Badge:** Embeddable `<script>` snippet + downloadable PNG badge.
- **SEO:** JSON-LD `Organization` + `Service` schema, sitemap entry, OG image.

### Database
- `trust_centers` (user_id, slug unique, is_published, logo_url, primary_color, custom_sections jsonb, gated_doc_request_email)
- `trust_center_visibility` (trust_center_id, section_key, is_public) — explicit allowlist per section
- `trust_center_doc_requests` (trust_center_id, requester_name, email, message, status) — leads from the gated CTA
- Public RLS: `SELECT` allowed where `is_published = true`; everything else owner-only.

### Out of scope
- Custom domains per Trust Center (Phase 2.5 if asked).
- Email verification on doc requests — just rate-limit + honeypot edge function (existing pattern).

---

## Phase 3 — AI-Answered Credentialing Questionnaires

**Goal:** When CareSource/Molina/Buckeye sends a 200-row credentialing or RFP spreadsheet, FocusOS drafts answers from the agency's existing data and past answers. Human reviews and exports.

### What gets built
- **Page:** `/credentialing/questionnaires` — list of uploaded questionnaires with status (draft/in-review/sent), avg AI confidence.
- **Upload flow:** CSV/XLSX upload → parser detects Question column + Answer column → preview → confirm.
- **AI drafting:** Edge function `questionnaire-ai-draft` calls Lovable AI Gateway (`google/gemini-3-flash-preview` default, `gpt-5.2` opt-in for hard ones) with: question text + agency profile + retrieved past answers (vector search on `answer_library`) + relevant evidence_items. Returns answer + confidence + source citations.
- **Reviewer UI:** Side-by-side question / AI answer / source citations / "edit", "approve", "needs research" buttons. Bulk approve high-confidence rows.
- **Answer Library:** Every approved answer goes into a reusable library, vector-embedded for the next questionnaire (the loop gets smarter over time).
- **Export:** Back to original CSV/XLSX structure, ready to email/upload to MCO portal.

### Database
- `questionnaires` (user_id, name, mco_name, source_file_url, status, total_questions, answered_count, avg_confidence)
- `questionnaire_questions` (questionnaire_id, row_index, question_text, ai_answer, ai_confidence, ai_sources jsonb, human_answer, status)
- `answer_library` (user_id, question_text, answer_text, embedding vector(1536), tags[], times_used, last_used_at)
- pgvector extension enabled for similarity search.

### Out of scope
- Direct submission to MCO portals (those don't have APIs).
- Multi-language questionnaires.

---

## Technical Notes

- **Stack:** Reuses existing pattern — `PageHeader`, `getPhaseTheme('sustain')`, `Card variant`, `framer-motion`, `useDataFetch`, `AuthLoadingState`, `sonner`. No new libraries except `pgvector` (Phase 3) and `xlsx` parser (Phase 3).
- **AI:** Lovable AI Gateway only (no new API keys). Default `gemini-3-flash-preview`.
- **Storage:** New bucket `evidence-cache` (private) for Phase 1; reuses `documents` for Phase 2/3.
- **Pricing/tier:** All three land behind the existing `featureKey` toggle system so they can be Tier 2 add-ons in *Add Tools* drawer. Default ON for Enterprise tier, opt-in for Pro.
- **Navigation:** All three slot under **SUSTAIN** phase in the sidebar (existing IA), not new top-level items.

---

## Estimated scope
- **Phase 1:** ~7 files (1 page, 3 components, 1 edge function, 1 migration, 1 cron insert). ~1 build session.
- **Phase 2:** ~9 files (1 public page, 1 admin page, 2 edge functions, 1 migration, badge generator). ~1 build session.
- **Phase 3:** ~11 files (2 pages, 4 components, 2 edge functions, 1 migration with pgvector, xlsx parser). ~1–2 build sessions.

**Recommendation:** Approve this plan, then I build **Phase 1 first** in build mode. You test it end-to-end before I start Phase 2.
