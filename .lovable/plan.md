## Scope reality check

This is a **Large** request (per your credit rules). The app has 1,000+ component files. A true "review the entire app" would burn many credits and produce a sprawling diff. I recommend phasing it.

## Proposed phased plan

### Phase 1 — Automated pattern sweep (low credit, high ROI)
Search the codebase for known low-contrast antipatterns and fix them mechanically:

- `text-white` / `text-slate-100` on light or unspecified backgrounds
- `text-gray-300|400`, `text-slate-300|400` as body text
- `text-muted-foreground/40|50|60` (over-faded muted text)
- `text-{color}-foreground` on cards that don't actually use that color bg
- Dark text on dark gradient cards / light text on light cards (the bug class we've already hit on EVV, shift notes, snapshot packs)
- Placeholder text using arbitrary gray instead of `placeholder:text-muted-foreground`
- Icon-only buttons missing visible label or `aria-label` (a11y adjacent)

Deliverable: a categorized report of every match + a single batched edit pass fixing them using semantic tokens (`text-foreground`, `text-muted-foreground`) or explicit `text-slate-900` on known-light cards, per your existing core memory rule.

### Phase 2 — Visual QA of high-traffic routes
Screenshot and eyeball these (in this order), fixing anything Phase 1 missed:

1. `/` landing + auth pages
2. Dashboard / Command Center
3. EVV employee portal (Zions) — already partially fixed
4. Shift Notes + acknowledgments
5. Compliance Dashboard + Snapshot
6. Coaching + Learn hubs
7. Admin pages

### Phase 3 — Targeted hubs you call out
If you want, name specific pages and I'll do a deeper per-component pass.

## What I will NOT touch
- Layout, spacing, copy, features
- Theme tokens in `index.css` (unless a token itself is broken — I'll flag and ask first)
- Dark mode (project is light-themed per core memory)

## Recommendation
Approve **Phase 1 only** first. That's the highest-leverage pass and keeps credits sane. After you see the diff we decide whether Phase 2 is worth it.

**Question before I start:** Phase 1 only, or Phase 1 + Phase 2 of the top 7 routes?