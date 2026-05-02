
# Progressive Disclosure + Multi-Track Workspace

Goal: Stop overwhelming new users with 50 features. Give every role a focused **Essential 7** by default, let them add tools on demand, and add a true **Independent Provider** track plus the full **DODD service catalog** with a builder for custom services.

---

## 1. Tier 1 — Essential 7 (per role, sidebar default)

### Agency Owner (DODD)
1. Start Here (`/pathway`)
2. Agency Setup Wizard (`/welcome`)
3. FocusOS Snapshot (`/snapshot`)
4. Paperwork Playbook (`/paperwork-playbook`)
5. Command Center (`/command-center`)
6. Billing Setup (`/billing`)
7. Learn Hub (`/learn`)

### Independent Provider (NEW parallel track)
1. Start Here — IP edition
2. IP Setup Wizard (sole-prop, Medicaid #, no DSP/HR scope)
3. FocusOS Snapshot (IP ruleset — fewer OAC categories)
4. IP Paperwork Pack (timesheets, service docs, no employee policies)
5. My Day (simplified dashboard — schedule + billing only)
6. Billing & Claims
7. Learn Hub

### DSP, QA Lead, Admin
Existing Tier 1 surfaces stay; we just classify the rest as Tier 2/3.

---

## 2. Tier 2 — Unlock-as-you-grow packs (hidden behind "+ Add Tools")

| Pack | Tools |
|---|---|
| A. Hiring staff | HR Hub, Staff Scheduling, DSP Analytics, Payroll, Staffing Intelligence |
| B. I have clients | Client Acquisition, EHR/Care Plans, E-Signature, LifeCourse, **Service Lines** |
| C. Audit prep | Mock Audit, Site Visit Prep, POC Helper, Ohio Regulatory, OTS, MUI |
| D. Scaling | Multi-Location, Enterprise Ops, MCO, 837P, EVV, Capital, Financial Reports |
| E. Brand & growth | Marketing Automation, FocusOS Connect, Provider Forum, Affiliate, County Board, Presentation Tools |

---

## 3. Tier 3 — Power tools (⌘K Command Palette only, never sidebar)

Studio Agent · Live Page Sharing · Consultant Hub · Multi-State Hub · OASIS Clinical · Specialized Tracks · Group Coaching admin · Pricing Strategy admin · Capital advanced modules

---

## 4. DODD Service Catalog (multi-select on agency profile)

Standard services (with HCPCS where applicable):
1. Homemaker/Personal Care (HPC) — T1019
2. Adult Day Support (ADS) — T2021
3. Vocational Habilitation — T2015
4. Career Planning — T2019
5. Individual Employment Support — H2023
6. Group Employment Support — H2025
7. Non-Medical Transportation (NMT) — T2003
8. Shared Living — T2033
9. Respite — T1005

**Custom Service Builder**: Owner can add agency-defined services with: name, category, billing code, unit type, description, color. Custom services appear alongside standard ones in the agency's profile and feed into Billing Setup, Care Plans, and Snapshot.

---

## 5. UI Spec — "+ Add Tools" Drawer

**Triggers:**
- Sidebar: persistent `[+ Add Tools]` button above user profile
- Pathway page: inline card "Need more? Browse 40+ optional tools →"

**Drawer (right Sheet, w-[480px], framer-motion):**
- Header: "Customize your workspace"
- Sub: "Add tools as your agency grows. Remove anytime in Profile → Features."
- Body: 5 collapsible Pack accordions (A–E) + Service Lines section
- Each row: icon + name + 1-line description + `[+ Add]` toggle
- Pinned tools appear in sidebar instantly
- Footer: link to Profile → Features

**Service Lines section:**
- Multi-select chips for the 9 standard DODD services
- "+ Define custom service" button → opens secondary modal (Service Builder form)
- Selected services drive what Pack B unlocks (e.g. picking NMT enables Trip Logs, EVV transport variant)

---

## 6. Architecture (technical)

```text
src/config/featureTiers.ts        → TIER_1 / TIER_2_PACKS / TIER_3 by role
src/config/dodd-services.ts       → 9 standard services + metadata
src/config/roles.ts               → adds 'independent_provider' to existing roles
src/hooks/useEnabledFeatures.ts   → merges Tier 1 defaults + user-pinned + service-driven unlocks (localStorage)
src/hooks/useServiceLines.ts      → reads selected + custom services from workspace_preferences
src/components/AddToolsDrawer.tsx → Sheet UI
src/components/ServiceBuilderDialog.tsx → custom service form
```

**Storage:** localStorage first (key: `focusos:workspace_prefs`). Schema-ready so we can lift to a `user_workspace_preferences` table later without UI changes.

**Independent Provider routing:** `useEnabledFeatures` checks role; if `independent_provider`, swaps Tier 1 set + uses IP variants of Setup Wizard, Snapshot, Paperwork.

---

## 7. File-by-File Change List (14 files)

| # | File | Change |
|---|---|---|
| 1 | `src/config/featureTiers.ts` | NEW — tier definitions per role |
| 2 | `src/config/dodd-services.ts` | NEW — 9 DODD services catalog |
| 3 | `src/config/roles.ts` (or equivalent) | Add `independent_provider` role |
| 4 | `src/config/navigation.ts` | Filter sidebar by tier + role |
| 5 | `src/hooks/useEnabledFeatures.ts` | NEW — pinned/enabled state |
| 6 | `src/hooks/useServiceLines.ts` | NEW — selected + custom services |
| 7 | `src/components/AddToolsDrawer.tsx` | NEW — Sheet drawer |
| 8 | `src/components/ServiceBuilderDialog.tsx` | NEW — custom service form |
| 9 | `src/components/AppSidebar.tsx` | Add `[+ Add Tools]` button + consume tier hook |
| 10 | `src/pages/PathwayPage.tsx` | Add "Browse tools" card; swap content for IP role |
| 11 | `src/pages/OnboardingPage.tsx` | Add Independent Provider option to role selector |
| 12 | `src/pages/ProfilePage.tsx` (Features tab) | Sync existing toggles with tier model + service lines section |
| 13 | `src/pages/IndependentProviderSetup.tsx` (or reuse Welcome with variant) | NEW — IP setup wizard |
| 14 | `mem://features/customization/feature-tier-system` | NEW memory documenting the model |

---

## 8. What's intentionally deferred

- DB migration (start localStorage; promote later if cross-device sync requested)
- Smart contextual suggestions ("you hired 3 staff — enable Scheduling?") — Phase 2
- IP-specific compliance ruleset deep-dive (use simplified Snapshot for v1, full ruleset later)
- Custom services with bespoke POC templates (v1: name + code + description only)
- Per-role Tier 1 redesign for DSP / QA Lead beyond classifying their tools

---

## 9. Acceptance criteria

- New Owner sees exactly 7 sidebar items, not 50
- "+ Add Tools" drawer opens, lets user pin Pack B → tool appears in sidebar instantly
- Independent Provider can sign up → lands on IP Pathway → never sees DSP/HR/Multi-Location tools
- Owner can add NMT + a custom service "Mobile Tech Coaching" → both appear in Billing Setup dropdowns
- Removing a pinned tool from Profile → Features removes it from sidebar
- ⌘K still finds Tier 3 tools by name
