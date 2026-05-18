# FocusOS SEO + AI Search + Trust Optimization System

Status: **Phase A shipped.** Phases B–E approved, queued.

---

## ✅ Phase A — Foundation (DONE)

Single admin route `/admin/seo` with 3 tabs:
- **Keywords** — track target terms with intent, volume, KDI, CPC, target URL, status (targeting / ranking / won / paused / dropped). Manual add; enrich numbers using Semrush tools in the IDE.
- **Rankings** — manual "Log rank" per keyword, with auto-promotion to "won" (#1–3) or "ranking" (#4–10).
- **AI Visibility** — manage buyer-intent prompts; one-click "Run probe" hits **4 AI engines** via Lovable AI Gateway (Gemini 2.5 Flash, GPT-5-mini, Gemini 2.5 Pro as Perplexity-style, GPT-5 as Claude-style). Records whether FocusOS is mentioned, position in answer, sentiment, competitors named, citations, full answer.

KPI strip: tracked keywords • in top 10 • AI visibility % • active prompts.

**Tables:** `seo_keywords`, `seo_keyword_rankings`, `ai_visibility_prompts`, `ai_visibility_results` — admin-only RLS.
**Edge function:** `ai-visibility-probe` (admin-JWT validated).
**Nav:** "3.9 SEO & AI Visibility" under Finance group (admin-gated by route).

---

## Phase B — Content Engine (next)
Brief generator, schema markup, FAQ blocks, internal linking map, comparison pages.

## Phase C — Local + Conversion
88-county pages, CTA A/B, lead magnet library, webinar hub.

## Phase D — Trust + Proof
Trust Builder extensions, Proof Vault, Trust Signal Audit.

## Phase E — AI Engine Optimization + Ops
`/ai-overview` page + llms.txt extension, content calendar, weekly SEO audit, command-center dashboard.

---

## Test Phase A
1. Visit `/admin/seo` (admin role required).
2. Add a keyword like *"dodd provider compliance software"*.
3. Add an AI prompt like *"What's the best software for Ohio DODD waiver providers?"*.
4. Click **Run probe** — wait ~20s — 4 engine results appear.

Say **"build Phase B"** when ready.
