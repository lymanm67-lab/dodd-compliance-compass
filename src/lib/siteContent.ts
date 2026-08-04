import { contentKey, detectKind, humanizeField, type ContentKind } from "@/lib/contentKeys";

export interface ContentField {
  /** Fully-qualified key, e.g. "home.hero.headline" */
  key: string;
  field: string;
  namespace: string;
  label: string;
  defaultValue: string;
  kind: ContentKind;
}

export interface ContentGroup {
  id: string;
  label: string;
  description: string;
  namespace: string;
  fields: ContentField[];
}

function group(
  id: string,
  label: string,
  description: string,
  namespace: string,
  defaults: Record<string, string>,
  labels: Record<string, string> = {}
): ContentGroup {
  return {
    id,
    label,
    description,
    namespace,
    fields: Object.entries(defaults).map(([field, defaultValue]) => ({
      key: contentKey(namespace, field),
      field,
      namespace,
      label: labels[field] ?? humanizeField(field),
      defaultValue,
      kind: detectKind(field, defaultValue),
    })),
  };
}

/* ---------------------------------------------------------------- */
/* Defaults — these mirror the hardcoded copy already in the app.    */
/* ---------------------------------------------------------------- */

export const HOME_HERO_DEFAULTS = {
  badge: "Purpose-Built for Ohio HCBS Providers",
  headlineLine1: "Be audit-ready",
  headlineHighlight: "all year",
  headlineLine2: "not just audit week.",
  subheadline:
    "From daily monitoring to audit readiness, FocusOS keeps your agency compliant and sustainable.",
  imagineHeading:
    "Imagine what it would feel like to pass your next audit with minor to no citations.",
  bullet1: "No last-minute scramble.",
  bullet2: "No hunting through inboxes.",
  bullet3: "No sinking feeling that something got missed.",
  primaryCtaLabel: "Take the FocusOS Snapshot",
  primaryCtaUrl: "/snapshot",
  secondaryCtaLabel: "Book a Demo",
  secondaryCtaUrl: "/consultation",
};

export const HOME_WHAT_IS_DEFAULTS = {
  badge: "Vertical ERP for HCBS",
  heading: "What FOCUS is",
  leadPrefix: "FOCUS is your ",
  leadHighlight: "vertical ERP",
  leadSuffix: " — an audit-readiness operating system.",
  subLead:
    "HR, Operations, Finance, and Compliance in one integrated platform built specifically for HCBS providers.",
  outcome: "an agency that is ready when it counts.",
};

export const HOME_HOW_IT_WORKS_DEFAULTS = {
  heading: "How it works",
  subheading: "Three simple steps to audit readiness",
  step1Title: "Set your standards",
  step1Description:
    "Upload policies, define requirements, and map training expectations by role.",
  step2Title: "Track the work",
  step2Description:
    "Assign tasks, collect acknowledgements, and log completion as you go.",
  step3Title: "Show your proof",
  step3Description:
    "Export audit-ready reports and evidence packets when reviewers ask.",
};

export const HOME_WHY_AUDITS_FAIL_DEFAULTS = {
  badge: "Common Citation Sources",
  heading: "Why audits go sideways",
  subheading:
    "Most citations do not come from one big mistake. They come from small gaps that pile up:",
  gap1: "A policy exists, but acknowledgements are missing",
  gap2: "Training happened, but proof is scattered or incomplete",
  gap3: "Tasks get done, but there is no consistent trail",
  gap4: "Corrective actions start, but closure evidence is thin",
  solutionHeading: "FocusOS helps you catch those gaps early",
  closing: "So you stay ready without burning out your team.",
};

export const HOME_CLOSING_CTA_DEFAULTS = {
  badge: "Start Building Proof Today",
  heading: "Stop hoping audit week goes well.",
  subheading: "Start running a system built for audit readiness.",
  body:
    "Book a demo and see how FocusOS builds proof day by day, supports quality care, and keeps your team on a clear path for growth.",
  ctaLabel: "Book a Demo",
  ctaUrl: "/consultation",
  finalQuestion:
    "If your audit were scheduled 30 days from now, what would you want to feel most confident about?",
};

export const ABOUT_HERO_DEFAULTS = {
  eyebrow: "FocusOS™",
  headline: "About Focused Driven Compliance",
  subheadline:
    "A paragon of excellence and integrity, serving the home healthcare, faith-based, and non-profit sectors across Ohio.",
  appSectionHeading: "About This App",
  appSectionBody:
    "Your comprehensive compliance management platform designed specifically for Ohio DODD provider agencies.",
};

export const FUNDED_AND_READY_DEFAULTS = {
  hostPhoto: "",
};

/* ---------------------------------------------------------------- */
/* Registry                                                          */
/* ---------------------------------------------------------------- */

export const CONTENT_GROUPS: ContentGroup[] = [
  group("home-hero", "Home — Hero", "The main headline block on the homepage.", "home.hero", HOME_HERO_DEFAULTS),
  group("home-what-is", "Home — What FOCUS Is", "Explainer section under the hero.", "home.whatIs", HOME_WHAT_IS_DEFAULTS),
  group("home-how-it-works", "Home — How It Works", "The three-step process section.", "home.howItWorks", HOME_HOW_IT_WORKS_DEFAULTS),
  group("home-why-audits-fail", "Home — Why Audits Fail", "Pain-point section listing common citation sources.", "home.whyAuditsFail", HOME_WHY_AUDITS_FAIL_DEFAULTS),
  group("home-closing-cta", "Home — Closing CTA", "Bottom-of-page call to action.", "home.closingCta", HOME_CLOSING_CTA_DEFAULTS),
  group("webinar-funded", "Webinar — Funded and Ready", "Imagery for the Funded and Ready webinar series page.", "webinar.fundedAndReady", FUNDED_AND_READY_DEFAULTS),
  group("about", "About Page", "Hero and intro copy on the About page.", "about.hero", ABOUT_HERO_DEFAULTS),
];

export function findGroup(id: string) {
  return CONTENT_GROUPS.find((g) => g.id === id);
}

export const ALL_CONTENT_FIELDS: ContentField[] = CONTENT_GROUPS.flatMap((g) => g.fields);
