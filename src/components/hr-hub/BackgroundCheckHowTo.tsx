import { useState } from "react";
import { ChevronDown, Fingerprint, ShieldCheck, Repeat, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

type Section = {
  id: string;
  title: string;
  icon: typeof Fingerprint;
  color: string;
  bg: string;
  border: string;
  intro: string;
  steps: { title: string; detail: string; link?: { label: string; url: string } }[];
  sources: { label: string; url: string }[];
};

const SECTIONS: Section[] = [
  {
    id: "bci-fbi",
    title: "BCI & FBI Background Check (Webcheck)",
    icon: Fingerprint,
    color: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    intro:
      "Required for every applicant before hire and as a condition of DODD certification. BCI is required for all applicants; FBI is also required if the applicant has lived outside Ohio in the last 5 years.",
    steps: [
      {
        title: "Find a Webcheck location",
        detail:
          "Locate an authorized Webcheck vendor near you. Bring a government-issued photo ID and the DODD reason code.",
        link: {
          label: "Find a Webcheck Location",
          url: "https://services.dps.ohio.gov/Webcheck/Pages/Home.aspx",
        },
      },
      {
        title: "Use the correct reason code",
        detail:
          'Tell the Webcheck operator the applicant is being fingerprinted under ORC 5123.081 — DODD provider. The reason code on the request must be "DODD Provider" so results route to ARCS.',
      },
      {
        title: "Provide the DODD direct-billing/recipient info",
        detail:
          "Have results sent electronically to DODD (the agency-receiver code is set by DODD). Do NOT request a paper copy mailed to the applicant — the report must come directly to DODD.",
      },
      {
        title: "Pay the BCI (and FBI, if applicable) fee",
        detail:
          "Applicant or agency pays at the Webcheck site. Keep the receipt — you'll log it in ARCS.",
      },
      {
        title: "Wait for results to appear in ARCS",
        detail:
          "BCI results typically post in 1–3 business days; FBI results may take 5–10 days. Log into ARCS to retrieve and document the result.",
        link: {
          label: "Open ARCS",
          url: "https://its.prodapps.dodd.ohio.gov/ABR_Default.aspx",
        },
      },
    ],
    sources: [
      {
        label: "DODD — Webcheck for BCI & FBI",
        url: "https://dodd.ohio.gov/providers/initial-renewal-certification/Webcheck+for+bcii-and-fbi-background-check",
      },
      {
        label: "Ohio AG — Find a Webcheck location",
        url: "https://services.dps.ohio.gov/Webcheck/Pages/Home.aspx",
      },
    ],
  },
  {
    id: "arcs",
    title: "ARCS Registry Check (six mandatory registries)",
    icon: ShieldCheck,
    color: "text-blue-300",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    intro:
      "Before hire AND every 5 years thereafter, providers must check the applicant against six mandatory registries through ARCS, then record an initial hiring decision.",
    steps: [
      {
        title: "Sign in to ARCS via OHID",
        detail:
          "Use your OHID account with the Provider/Background Check role assigned. The first time, your administrator must complete the agency's initial ARCS registration.",
        link: {
          label: "Open ARCS",
          url: "https://its.prodapps.dodd.ohio.gov/ABR_Default.aspx",
        },
      },
      {
        title: "Search for an existing application or add the applicant",
        detail:
          "Search by name and DOB. If no record exists, click Add Application and enter legal name, DOB, SSN, address, and position.",
      },
      {
        title: "Run the six mandatory registry checks",
        detail:
          "ARCS auto-checks: (1) DODD Abuser Registry, (2) Nurse Aide Registry, (3) OIG List of Excluded Individuals, (4) System for Award Management (SAM), (5) Sex Offender Registry, (6) Ohio eLicense database. Any 'hit' must be reviewed and verified.",
      },
      {
        title: "Verify positive matches",
        detail:
          "If a registry returns a possible match, open the record, compare identifiers (DOB, SSN), and mark Verified Match or Not a Match with a brief note. A verified match on a disqualifying registry = do not hire.",
      },
      {
        title: "Attach BCI/FBI fingerprint results",
        detail:
          "Once Webcheck results arrive in ARCS, link them to the application and print/save the report for the personnel file.",
      },
      {
        title: "Enter the initial hiring decision",
        detail:
          "Choose Hire, Conditional Hire, or Do Not Hire. ARCS will require the rationale and date. This step finalizes the pre-hire screen.",
      },
    ],
    sources: [
      {
        label: "DODD — Background Check & ARCS",
        url: "https://dodd.ohio.gov/providers/initial-renewal-certification/background-check-arcs",
      },
      {
        label: "ARCS User Manual (PDF)",
        url: "https://dodd.ohio.gov/wps/wcm/connect/gov/4a5eeb25-da14-4a93-82ae-92b0c06e1eb3/ARCS+User+Manual+FINAL-+March+2022.pdf",
      },
    ],
  },
  {
    id: "rapback",
    title: "Rapback Enrollment (continuous monitoring)",
    icon: Repeat,
    color: "text-violet-300",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    intro:
      "Rapback continuously monitors employees' criminal records after hire. DODD providers are required to enroll all direct-care staff. Enrollment is done inside ARCS once the BCI/FBI results are on file.",
    steps: [
      {
        title: "Confirm the employee has a completed BCI (and FBI, if required) on file in ARCS",
        detail:
          "Rapback piggy-backs on the existing fingerprint record — there is no separate fingerprinting trip.",
      },
      {
        title: "Open the employee's ARCS application",
        detail:
          'In ARCS, search the employee, open their record, and click the "Rapback Enrollment" tab.',
      },
      {
        title: 'Click "Enroll in Rapback"',
        detail:
          "Confirm the employee's identifiers, position, and hire date. ARCS submits the enrollment to BCI.",
      },
      {
        title: "Pay the Rapback enrollment fee",
        detail:
          "Fee is billed to the agency through DODD's direct-billing system. Confirm the invoice in your DODD billing portal.",
      },
      {
        title: "Receive enrollment confirmation",
        detail:
          'You\'ll see "Rapback: Enrolled" with a date stamp on the employee record. Save/print the confirmation for the personnel file.',
      },
      {
        title: "Monitor for Rapback notifications",
        detail:
          "If the employee is later arrested or charged, BCI sends a notification through ARCS. Review immediately, document review in the file, and take appropriate action under your discipline policy.",
      },
      {
        title: "Un-enroll on separation",
        detail:
          'When an employee leaves, return to the Rapback tab and click "Un-Enroll" to stop billing and monitoring.',
      },
    ],
    sources: [
      {
        label: "DODD — Enrolling in Rapback",
        url: "https://dodd.ohio.gov/providers/initial-renewal-certification/enrolling-in-rapback",
      },
      {
        label: "ARCS User Manual (PDF)",
        url: "https://dodd.ohio.gov/wps/wcm/connect/gov/4a5eeb25-da14-4a93-82ae-92b0c06e1eb3/ARCS+User+Manual+FINAL-+March+2022.pdf",
      },
    ],
  },
];

export function BackgroundCheckHowTo() {
  const [openId, setOpenId] = useState<string | null>("bci-fbi");

  return (
    <div className="mt-3 space-y-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
        Step-by-step instructions
      </p>
      {SECTIONS.map((s) => {
        const Icon = s.icon;
        const isOpen = openId === s.id;
        return (
          <div key={s.id} className={cn("rounded-lg border", s.border, s.bg)}>
            <button
              onClick={() => setOpenId(isOpen ? null : s.id)}
              className="w-full flex items-center justify-between gap-2 p-2.5 text-left hover:bg-white/5 transition-colors rounded-lg"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon className={cn("w-4 h-4 shrink-0", s.color)} />
                <span className={cn("text-xs font-semibold truncate", s.color)}>{s.title}</span>
              </div>
              <ChevronDown
                className={cn(
                  "w-3.5 h-3.5 text-muted-foreground transition-transform shrink-0",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-3 pb-3 pt-0 space-y-2.5">
                <p className="text-[11px] text-white/80 leading-relaxed">{s.intro}</p>
                <ol className="space-y-2">
                  {s.steps.map((step, i) => (
                    <li key={i} className="flex gap-2 text-[11px]">
                      <span
                        className={cn(
                          "shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border",
                          s.color,
                          s.border
                        )}
                      >
                        {i + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold text-white">{step.title}</p>
                        <p className="text-white/70 mt-0.5 leading-relaxed">{step.detail}</p>
                        {step.link && (
                          <a
                            href={step.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "inline-flex items-center gap-1 mt-1 text-[10px] hover:underline",
                              s.color
                            )}
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            {step.link.label}
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="pt-2 border-t border-white/10 space-y-0.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                    Official sources
                  </p>
                  {s.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[10px] text-amber-400 hover:text-amber-300 hover:underline truncate"
                    >
                      ↗ {src.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
