# FocusOS SEO + AI Search + Trust Optimization System

A 19-module admin suite to make focusosapp.com easier to **find** (Google), **understand** (AI engines: ChatGPT, Perplexity, Gemini, Claude), **trust** (DODD providers), and **choose** (convert to demo/trial/paid).

Grouped into **5 phases**, each independently shippable. You approve/cut per phase before I build it.

---

## What already exists (reused, not rebuilt)

- Trust Center tables (Phase 2 prior work) → powers Modules #3, #10
- `evidence_items` + AI classification pattern → reused for Module #5
- `useAutoSEO`, sitemap generators, `public/llms.txt` → extended for Modules #4, #15, #18
- `PageHeader`, `getPhaseTheme('sustain')`, `Card`, `useDataFetch`, `sonner`, Lovable AI Gateway → all reused

---

## Phase A — Foundation: Keyword Intelligence + Visibility Tracking (3 modules)

**Goal:** Know what to write, watch how it ranks, watch how AI engines describe FocusOS.

1. **SEO Keyword Intelligence Dashboard** — track target keywords (DODD provider compliance, OAC 5123 software, Ohio HCBS billing software, etc.). Manual seed list + Semrush enrichment (volume, difficulty, CPC). Status: targeting / ranking / won.
2. **Rank Tracker** — daily edge function pulls Google position for each tracked keyword via Semrush. Trend chart + alerts on drop ≥3 positions.
6. **AI Search Visibility Monitor** — weekly job asks ChatGPT/Perplexity/Gemini/Claude (via Lovable AI Gateway) 30 buyer-intent questions ("best DODD compliance software", "how do Ohio HCBS providers track OAC 5123"). Detects whether FocusOS is mentioned, position, sentiment, citations.

**Tables:** `seo_keywords`, `seo_keyword_rankings`, `ai_visibility_prompts`, `ai_visibility_results`
**Edge functions:** `seo-rank-sync` (daily cron), `ai-visibility-probe` (weekly cron)
**Route:** `/admin/seo` with 3 tabs

---

## Phase B — Content Engine: AI-Optimized Pages + FAQ + Schema (5 modules)

**Goal:** Ship pages Google + AI engines love. Each page auto-gets schema, FAQ, internal links, and is added to sitemap.

4. **Content Brief Generator** — given a target keyword → generates outline, H1/H2s, target length, related entities, FAQ pairs, internal link suggestions, suggested CTAs. Gemini-2.5-pro powered.
5. **Schema Markup Generator** — drops correct JSON-LD per page type (SoftwareApplication, FAQPage, HowTo, BreadcrumbList, Organization, Service, LocalBusiness, Review). Stored per route, injected via `useAutoSEO` extension.
7. **FAQ Block Manager** — reusable FAQ blocks per topic, auto-embedded into matching pages with FAQPage schema. (AI engines love structured Q&A.)
8. **Internal Linking Map** — graph of every page, suggested hub→spoke links based on shared keywords, one-click insert.
14. **Comparison Page Builder** — templated long-form comparison pages (FocusOS vs Therap, FocusOS vs spreadsheets, FocusOS vs generic EHR for DODD). Pre-fills feature matrix from existing feature catalog.

**Tables:** `seo_pages` (route, primary_keyword, brief jsonb, status), `seo_faqs`, `seo_schema_blocks`, `seo_internal_links`, `comparison_pages`
**Edge function:** `seo-brief-generator`
**Routes:** `/admin/seo/content`, `/admin/seo/schema`, `/admin/seo/faqs`, `/admin/seo/links`, `/admin/seo/comparisons`

---

## Phase C — Local + Conversion Layer (4 modules)

**Goal:** Win Ohio county-level searches and convert visitors who land.

9. **Local SEO Page Builder** — auto-generates "DODD provider software in {county}" pages for all 88 Ohio counties. Pulls live county board data (already in `useFavoriteCountyBoards`), MCO contacts, county-specific compliance notes. LocalBusiness + Service schema.
11. **CTA & Conversion Optimizer** — A/B test framework on top of existing `useABTest`. Per-page CTA variants (Book Demo / Start Free Trial / Join Webinar / Download Toolkit). Tracks impressions, clicks, conversions, win rate.
12. **Lead Magnet Library** — DODD-specific PDFs (OAC Cheat Sheet, Site Visit Prep Kit, MUI Reporting Template, First-Year Agency Checklist). Each is gated → captures email → triggers nurture sequence (reuses existing email automations).
13. **Webinar / Demo Registration Hub** — central page listing all upcoming webinars + demos with one form, calendar add, auto Zoom reminder (reuses Zoom integration). Schema: Event.

**Tables:** `local_seo_pages`, `cta_experiments`, `cta_results`, `lead_magnets`, `lead_magnet_downloads`, `webinar_events`
**Edge functions:** `local-seo-generate`, `lead-magnet-deliver`
**Routes:** `/admin/seo/local`, `/admin/seo/cta`, `/admin/seo/lead-magnets`, `/webinars` (public) + `/admin/webinars`

---

## Phase D — Trust + Proof Layer (3 modules)

**Goal:** Make trust visible to humans + machines.

3. **Trust Builder (extends existing Trust Center)** — adds review snippets, county board endorsements, badge gallery, founder photo + bio block, "as seen in" logos. Toggle per Trust Center.
10. **Proof Vault** — case studies, testimonials, agency success metrics (% increase in compliance pass rate, hours saved on MUI reports). Auto-published to relevant pages + structured as Review/Rating schema.
16. **Trust Signal Audit** — automated checklist: HTTPS ✓, privacy policy ✓, BAA available ✓, contact NAP consistent ✓, team page exists ✓, real testimonials ≥10 ✓. Score 0-100 with fix-it queue.

**Tables:** `proof_items` (case_study / testimonial / metric), `trust_audit_runs`, `trust_audit_findings`
**Extends:** `trust_center_sections` with new section types
**Routes:** `/admin/seo/proof`, `/admin/seo/trust-audit`

---

## Phase E — AI Engine Optimization + Operations (4 modules)

**Goal:** Be the answer AI engines cite. Run the system continuously.

15. **AI Engine Optimization Pack** — extends `public/llms.txt` with structured FocusOS knowledge file (features, pricing, who-it's-for, comparisons, FAQs). Generates `/ai-overview` page that AI crawlers prefer. Adds `<meta name="ai-summary">`, conversational FAQ format.
17. **Content Calendar** — Kanban (idea → drafting → published) with auto-suggestions from Module #4 + keyword gaps from `semrush--competitive_analysis`. Assignees, due dates, status sync to `seo_pages`.
18. **SEO Maintenance Checklist** — extends existing `seoMaintenanceChecklist` data. Weekly automated audit: broken internal links, missing alt text, pages with thin content (<300 words), pages missing schema, orphan pages. Existing `scripts/check-external-links.mjs` reused.
19. **SEO Command Center (dashboard)** — single page that summarizes: total tracked keywords, % in top 10, AI visibility score, organic traffic trend, conversions this week, top winning pages, top losing pages, open audit issues. Home of `/admin/seo`.

**Tables:** `content_calendar_items`, `seo_audit_runs`, `seo_audit_findings`
**Edge functions:** `seo-weekly-audit` (cron), `ai-overview-rebuild`
**Routes:** `/admin/seo` (command center is the index), `/admin/seo/calendar`, `/admin/seo/audit`, `/ai-overview` (public)

---

## Navigation

Single new admin sidebar item: **SEO & AI Visibility** (admin-only via `AdminOnly`), under SUSTAIN phase. Internal tabs match phases above. Public routes (`/webinars`, `/ai-overview`, local SEO pages, comparison pages, lead-magnet pages) added to `noSidebarRoutes` and sitemap.

## Technical notes

- **Stack:** all existing primitives — no new dependencies.
- **AI:** Lovable AI Gateway only. Default `gemini-2.5-flash`; `gemini-2.5-pro` for content briefs; `gpt-5-mini` for AI-visibility probes (independent voice).
- **External data:** Semrush via existing connector (already wired). No new keys.
- **Cron:** rank sync daily, AI visibility weekly, SEO audit weekly.
- **Permissions:** entire suite admin-only. Public output (pages, schema, magnets) is anonymous-readable.

## Estimated scope per phase

| Phase | Files | Tables | Edge fns | Sessions |
|---|---|---|---|---|
| A | ~10 | 4 | 2 | 1 |
| B | ~14 | 5 | 1 | 1–2 |
| C | ~12 | 6 | 2 | 1–2 |
| D | ~8 | 3 | 0 | 1 |
| E | ~10 | 3 | 2 | 1 |
| **Total** | **~54** | **21** | **7** | **5–7** |

## Recommendation

Approve this plan, then I build **Phase A first** (single dashboard, immediately useful, lowest risk). You test it end-to-end before I touch Phase B.

**Want to cut anything?** Common cuts: drop Module #14 (Comparison Pages) if you'd rather write those manually; drop Module #11 (CTA A/B) if you already use a third-party tool; merge Phases D + E if you want fewer milestones.
