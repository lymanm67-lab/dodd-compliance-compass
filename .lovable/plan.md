# Phase 1: Visual Consistency Foundation

Lock in the building blocks so every future page looks like the same product. No mass-migration of existing pages — we only add the primitives now and adopt them when pages are next touched.

## Current state (verified)

- `src/lib/colorMap.ts` exists but only has 10 raw color keys (`green`, `blue`, etc.) tuned for **dark** themes (e.g. `text-green-400`, `bg-green-500/5`). It has no concept of phases (start/operate/hire/sustain/exit) and no light-theme tokens.
- `src/components/PageTemplate.tsx` exists with a basic header but is only used in a few pages. Most pages roll their own header markup with inconsistent icon sizes, gradients, and spacing.
- shadcn `Card` has no variants — every page hand-rolls `className="border-dashed bg-gradient-to-br ..."`.

## What we're building

### 1. New file: `src/lib/phaseTheme.ts`

Single source of truth mapping every "phase" / domain to a consistent token bundle.

Phase keys: `start`, `operate`, `hire`, `sustain`, `exit`, `learn`, `compliance`, `billing`, `growth`, `neutral`.

Each entry returns:

```text
{
  accent:     "text-emerald-500",          // icon + accent color
  iconBg:     "bg-emerald-500/10",         // icon chip background
  border:     "border-emerald-500/20",     // card border
  bgSubtle:   "bg-emerald-500/5",          // card subtle bg
  gradient:   "from-emerald-500/10 via-background to-background",
  badge:      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
}
```

Helper export: `getPhaseTheme(phase: PhaseKey)` returns the bundle (with `neutral` fallback).

This sits alongside `colorMap.ts` (we don't break existing usage). New code uses `phaseTheme`.

### 2. New file: `src/components/PageHeader.tsx`

Standardized page top. Replaces the 5 different header patterns currently in use.

Props:

```text
{
  title:        string;
  subtitle?:    string;
  icon?:        LucideIcon;
  phase?:       PhaseKey;          // drives icon chip color
  badge?:       ReactNode;         // small status pill, top-right of title
  actions?:     ReactNode;         // CTA slot (right side)
  breadcrumbs?: ReactNode;         // optional crumb row above title
  className?:   string;
}
```

Layout:
- Icon chip (gradient bg from `phaseTheme`) + title + subtitle on left
- Actions slot on right (wraps to new line on mobile)
- Icon size locked to `h-6 w-6` (header tier)
- Title: `text-2xl md:text-3xl font-bold tracking-tight`
- Subtitle: `text-sm md:text-base text-muted-foreground max-w-2xl`

### 3. Extend `src/components/ui/card.tsx` with variants

Add a `variant` prop via `cva`. Existing `<Card>` calls without `variant` keep working unchanged (default behavior identical to today).

Variants:
- `default` — what we have today (no change)
- `feature` — gradient subtle bg + colored border, for highlight/CTA cards
- `dashed` — dashed border + tinted bg, for "Browse / Add more" prompts
- `phase` — accepts a `phase` prop, applies `phaseTheme` border + bgSubtle

Implementation: `cardVariants` cva with these 4 options. Card component reads `variant` and `phase` props, composes className. Backwards compatible.

### 4. Icon size convention (documentation only)

Add a short comment block at top of `phaseTheme.ts` documenting the 3-tier icon scale:
- `h-4 w-4` — inline / table / button icons
- `h-5 w-5` — card body icons, list items
- `h-6 w-6` — page header icons

No code enforcement yet — we'll lint via review when touching pages.

### 5. Update memory

Add memory file `mem://style/visual-consistency-primitives` describing the new primitives so future sessions reach for them automatically. Update index.

## Files touched

```text
NEW   src/lib/phaseTheme.ts                              ~80 LOC
NEW   src/components/PageHeader.tsx                      ~70 LOC
EDIT  src/components/ui/card.tsx                         +cva variants, ~30 LOC delta
NEW   mem://style/visual-consistency-primitives          memory file
EDIT  mem://index.md                                     add reference line
```

5 file changes total. Zero existing pages modified — pure additive.

## What this does NOT do (intentional)

- No mass migration of existing pages (Phase 2, deferred to natural edits).
- No removal of `colorMap.ts` (kept for backward compat with cards already using it).
- No theme/palette changes — works with all 7 existing palettes.
- No font, spacing, or layout overhauls.

## Acceptance check

After build, you should be able to write a brand-new page in ~10 lines:

```tsx
<PageHeader
  title="Compliance Hub"
  subtitle="Track audits, citations, and remediation."
  icon={ShieldCheck}
  phase="compliance"
  actions={<Button>New audit</Button>}
/>
<Card variant="feature" phase="compliance">...</Card>
<Card variant="dashed">...</Card>
```

…and it will visually match every other page using the primitives.

## Risk

Low. Additive changes only. Existing `<Card>` calls untouched. `colorMap` untouched. No route or data changes.
