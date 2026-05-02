/**
 * Phase Theme — single source of truth for color tokens per agency lifecycle phase / domain.
 *
 * Use this in NEW code instead of raw color classes. Existing pages using
 * `colorMap.ts` continue to work; we'll migrate opportunistically when pages
 * are next touched.
 *
 * Icon size convention (use these 3 tiers consistently across the app):
 *   - h-4 w-4 → inline / table / button icons
 *   - h-5 w-5 → card body icons, list items
 *   - h-6 w-6 → page header icons (PageHeader uses this)
 */

export type PhaseKey =
  | "start"
  | "operate"
  | "hire"
  | "sustain"
  | "exit"
  | "learn"
  | "compliance"
  | "billing"
  | "growth"
  | "neutral";

export interface PhaseTheme {
  /** Icon and accent text color (e.g. "text-emerald-500") */
  accent: string;
  /** Icon chip background (e.g. "bg-emerald-500/10") */
  iconBg: string;
  /** Card border color */
  border: string;
  /** Subtle card background */
  bgSubtle: string;
  /** Gradient classes (for use with `bg-gradient-to-br`) */
  gradient: string;
  /** Badge / pill classes (bg + text) */
  badge: string;
}

const THEMES: Record<PhaseKey, PhaseTheme> = {
  start: {
    accent: "text-emerald-500",
    iconBg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    bgSubtle: "bg-emerald-500/5",
    gradient: "from-emerald-500/10 via-background to-background",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  operate: {
    accent: "text-amber-500",
    iconBg: "bg-amber-500/10",
    border: "border-amber-500/20",
    bgSubtle: "bg-amber-500/5",
    gradient: "from-amber-500/10 via-background to-background",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  hire: {
    accent: "text-sky-500",
    iconBg: "bg-sky-500/10",
    border: "border-sky-500/20",
    bgSubtle: "bg-sky-500/5",
    gradient: "from-sky-500/10 via-background to-background",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  sustain: {
    accent: "text-violet-500",
    iconBg: "bg-violet-500/10",
    border: "border-violet-500/20",
    bgSubtle: "bg-violet-500/5",
    gradient: "from-violet-500/10 via-background to-background",
    badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  exit: {
    accent: "text-rose-500",
    iconBg: "bg-rose-500/10",
    border: "border-rose-500/20",
    bgSubtle: "bg-rose-500/5",
    gradient: "from-rose-500/10 via-background to-background",
    badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  learn: {
    accent: "text-indigo-500",
    iconBg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    bgSubtle: "bg-indigo-500/5",
    gradient: "from-indigo-500/10 via-background to-background",
    badge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  compliance: {
    accent: "text-orange-500",
    iconBg: "bg-orange-500/10",
    border: "border-orange-500/20",
    bgSubtle: "bg-orange-500/5",
    gradient: "from-orange-500/10 via-background to-background",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  billing: {
    accent: "text-green-500",
    iconBg: "bg-green-500/10",
    border: "border-green-500/20",
    bgSubtle: "bg-green-500/5",
    gradient: "from-green-500/10 via-background to-background",
    badge: "bg-green-500/10 text-green-700 dark:text-green-300",
  },
  growth: {
    accent: "text-cyan-500",
    iconBg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    bgSubtle: "bg-cyan-500/5",
    gradient: "from-cyan-500/10 via-background to-background",
    badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  },
  neutral: {
    accent: "text-primary",
    iconBg: "bg-primary/10",
    border: "border-primary/20",
    bgSubtle: "bg-primary/5",
    gradient: "from-primary/10 via-background to-background",
    badge: "bg-primary/10 text-primary",
  },
};

export function getPhaseTheme(phase?: PhaseKey | null): PhaseTheme {
  if (!phase) return THEMES.neutral;
  return THEMES[phase] ?? THEMES.neutral;
}
