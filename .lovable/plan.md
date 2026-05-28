## Phase 2 — Visual contrast QA of high-traffic routes

Goal: catch contrast issues Phase 1's pattern sweep missed by actually rendering the top routes and eyeballing them.

### Routes to audit (in order)
1. `/` — landing + auth entry
2. `/dashboard` (or Command Center equivalent)
3. `/agency/zions-caregivers/portal` — EVV employee portal
4. `/shift-notes` — Shift Notes + acknowledgments
5. `/compliance` — Compliance Hub + Snapshot
6. `/learn` + `/coach` — Learn / Coaching hubs
7. `/profile` — Profile + settings

### Method per route
- Navigate via browser tool, screenshot viewport (desktop 1280, then mobile 390).
- Crop any suspicious regions with image zoom to verify contrast.
- Log issues as: file → element → current class → proposed fix.
- Apply fixes using semantic tokens (`text-foreground`, `text-muted-foreground`) or explicit `text-slate-900` on known-light cards (per core memory rule).
- Re-screenshot after fixes to verify.

### Rules (per credit-discipline)
- Only contrast/visibility fixes. No layout, copy, spacing, or feature changes.
- No theme token edits in `index.css` — flag and ask if a token itself is broken.
- Skip intentionally-faded decorative text (icons at /30-60 opacity, hero gradients with `text-slate-300` on dark bg).
- One in-progress task at a time; batch fixes per route.

### Deliverable
A short per-route report (issues found + fixed, or "clean") and a single batched diff per route.

### Estimated scope
~7 routes × (screenshot + scan + targeted fixes) — Medium-Large. If any single route balloons (>10 issues), I'll stop and check in before continuing.

### Out of scope
- Admin-only pages (unless you call them out)
- Email/PDF templates
- Dark-mode variants (project is light-themed)

Approve to start with Route 1 (`/`).