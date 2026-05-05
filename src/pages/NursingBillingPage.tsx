import { useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stethoscope, ExternalLink, AlertTriangle, CheckCircle2, FileText, ChevronDown, ChevronUp } from "lucide-react";

const CPT_CODES = [
  { code: "99202", description: "New patient E&M, straightforward (15-29 min)", rate: "~$74", payer: "Medicaid FFS / MCO" },
  { code: "99203", description: "New patient E&M, low complexity (30-44 min)", rate: "~$114", payer: "Medicaid FFS / MCO" },
  { code: "99204", description: "New patient E&M, moderate complexity (45-59 min)", rate: "~$170", payer: "Medicaid FFS / MCO" },
  { code: "99212", description: "Established patient E&M, straightforward (10-19 min)", rate: "~$57", payer: "Medicaid FFS / MCO" },
  { code: "99213", description: "Established patient E&M, low complexity (20-29 min)", rate: "~$92", payer: "Medicaid FFS / MCO" },
  { code: "99214", description: "Established patient E&M, moderate (30-39 min)", rate: "~$131", payer: "Medicaid FFS / MCO" },
  { code: "99215", description: "Established patient E&M, high complexity (40-54 min)", rate: "~$184", payer: "Medicaid FFS / MCO" },
  { code: "99497", description: "Advance care planning, first 30 min", rate: "~$86", payer: "Medicaid FFS / MCO" },
];

const NURSING_HCPCS = [
  { code: "T1002", description: "RN services, up to 15 min", rate: "$9-13/15min", payer: "DODD IO Waiver" },
  { code: "T1003", description: "LPN/LVN services, up to 15 min", rate: "$6-9/15min", payer: "DODD IO Waiver" },
  { code: "T1001", description: "Nursing assessment / evaluation", rate: "$25-40/visit", payer: "DODD IO Waiver" },
  { code: "G0299", description: "Skilled nursing visit (RN, home health)", rate: "$140-160/visit", payer: "Medicare / ODM" },
  { code: "G0300", description: "Skilled nursing visit (LPN, home health)", rate: "$70-90/visit", payer: "Medicare / ODM" },
  { code: "T1502", description: "Medication admin, oral/IM/SC", rate: "$10-15/visit", payer: "Medicaid FFS" },
  { code: "T1503", description: "Medication admin, IV/IO push", rate: "$15-25/visit", payer: "Medicaid FFS" },
];

const PMHNP_CODES = [
  { code: "90792", description: "Psychiatric diagnostic eval WITH medical services (initial intake)", rate: "~$185", payer: "Medicaid / MCO / Medicare" },
  { code: "90791", description: "Psychiatric diagnostic eval (no medical services)", rate: "~$165", payer: "Medicaid / MCO" },
  { code: "99213", description: "Med management — established pt, low complexity (20-29 min)", rate: "~$92", payer: "Medicaid / MCO / Medicare" },
  { code: "99214", description: "Med management — established pt, moderate (30-39 min)", rate: "~$131", payer: "Medicaid / MCO / Medicare" },
  { code: "99215", description: "Med management — established pt, high complexity (40-54 min)", rate: "~$184", payer: "Medicaid / MCO / Medicare" },
  { code: "+90833", description: "Psychotherapy 30 min add-on to E/M", rate: "+$66", payer: "Medicaid / MCO" },
  { code: "+90836", description: "Psychotherapy 45 min add-on to E/M", rate: "+$87", payer: "Medicaid / MCO" },
  { code: "+90838", description: "Psychotherapy 60 min add-on to E/M", rate: "+$115", payer: "Medicaid / MCO" },
  { code: "90832", description: "Psychotherapy 30 min (standalone)", rate: "~$78", payer: "Medicaid / MCO" },
  { code: "90834", description: "Psychotherapy 45 min (standalone)", rate: "~$104", payer: "Medicaid / MCO" },
  { code: "90837", description: "Psychotherapy 60 min (standalone)", rate: "~$155", payer: "Medicaid / MCO" },
  { code: "90839", description: "Psychotherapy for crisis, first 60 min", rate: "~$160", payer: "Medicaid / MCO" },
  { code: "99441-99443", description: "Telephone E/M (5-30 min)", rate: "$30-95", payer: "Medicaid / MCO" },
];

const PORTALS = [
  { name: "Ohio PNM (Provider Network Management)", url: "https://ohpnm.omes.maximus.com/OH_PNM_PROD/Account/Login.aspx", description: "Primary enrollment portal for ALL Ohio Medicaid providers (NPs, agencies, individuals)." },
  { name: "Ohio Medicaid (ODM) Provider Page", url: "https://medicaid.ohio.gov/resources-for-providers/enrollment-and-support/enrollment-and-support", description: "Official enrollment instructions, manuals, and provider type lists." },
  { name: "PNM / Next Generation Portal (replaces MITS)", url: "https://ohpnm.omes.maximus.com/OH_PNM_PROD/Account/Login.aspx", description: "FFS claim submission, eligibility checks, prior auth lookups. (MITS retired 2022 — now consolidated into PNM.)" },
  { name: "Ohio CAQH ProView", url: "https://proview.caqh.org/", description: "Required for credentialing with all 6 Ohio MCOs." },
  { name: "Ohio Board of Nursing", url: "https://nursing.ohio.gov/", description: "APRN-CNP license verification, prescriptive authority, CTP." },
];

const MCO_PORTALS = [
  { name: "CareSource", url: "https://www.caresource.com/providers/ohio/" },
  { name: "Buckeye Health Plan", url: "https://www.buckeyehealthplan.com/providers.html" },
  { name: "Molina Healthcare of Ohio", url: "https://www.molinahealthcare.com/providers/oh/medicaid/home.aspx" },
  { name: "UnitedHealthcare Community Plan", url: "https://www.uhcprovider.com/en/health-plans-by-state/ohio-health-plans/oh-comm-plan-home.html" },
  { name: "AmeriHealth Caritas Ohio", url: "https://www.amerihealthcaritasoh.com/provider/index.aspx" },
  { name: "Anthem Blue Cross Blue Shield (Medicaid)", url: "https://providers.anthem.com/ohio-provider/home" },
  { name: "Aetna Better Health of Ohio (OhioRISE)", url: "https://www.aetnabetterhealth.com/ohio/providers.html" },
];

interface CollapsibleSectionProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  defaultOpen?: boolean;
  variant?: "default" | "feature";
  className?: string;
  children: ReactNode;
}

function CollapsibleSection({
  title,
  description,
  icon,
  defaultOpen = true,
  variant = "default",
  className,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card variant={variant} className={className}>
      <CardHeader className="cursor-pointer select-none" onClick={() => setOpen((o) => !o)}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="flex items-center gap-2 text-lg">
              {icon}
              {title}
            </CardTitle>
            {description && <CardDescription className="mt-1">{description}</CardDescription>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Collapse section" : "Expand section"}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => !o);
            }}
            className="shrink-0"
          >
            {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </div>
      </CardHeader>
      {open && <CardContent>{children}</CardContent>}
    </Card>
  );
}

export default function NursingBillingPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl space-y-6">
      <Helmet>
        <title>NP / Nursing Billing Quick Reference | FocusOS</title>
        <meta name="description" content="Ohio Nurse Practitioner & nursing billing codes, rates, PNM enrollment, and MCO portal links." />
      </Helmet>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-sky-500/30">
          <Stethoscope className="h-8 w-8 text-sky-500" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">NP / Nursing Billing Quick Reference</h1>
          <p className="text-foreground/80 mt-1">
            How Nurse Practitioners and nursing staff bill in Ohio — codes, rates, enrollment, and MCO portals.
          </p>
        </div>
      </div>

      {/* Key Rule Callout */}
      <CollapsibleSection
        variant="feature"
        className="border-amber-500/40"
        icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
        title="The #1 Rule"
      >
        <div className="text-sm space-y-2">
          <p><strong>NPs do NOT bill DODD waiver services directly.</strong> DODD waivers (IO, Level One, SELF) reimburse <em>habilitation</em>, not medical services.</p>
          <p>NP services are billed through <strong>Ohio Medicaid (ODM) FFS</strong> or one of the <strong>7 Ohio Medicaid MCOs</strong> — using standard CPT E&amp;M codes.</p>
          <p>The exception: <strong>Skilled nursing visits</strong> (RN/LPN) <em>can</em> be billed under the DODD IO waiver using HCPCS T-codes when on the ISP.</p>
        </div>
      </CollapsibleSection>

      {/* PMHNP-BC Psychiatric NP — moved above NP Billing Codes */}
      <CollapsibleSection
        variant="feature"
        className="border-violet-500/40"
        icon={<Stethoscope className="h-5 w-5 text-violet-500" />}
        title="PMHNP-BC — Psychiatric Mental Health Nurse Practitioner"
        description={
          <>
            Board-certified Psychiatric NPs (ANCC PMHNP-BC) provide psychiatric evaluations,
            medication management, and psychotherapy. They bill Medicaid, all 7 Ohio MCOs, and Medicare —
            and are highly sought after for I/DD dual-diagnosis (mental health + developmental disability) populations.
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-violet-500/30 bg-violet-500/5 p-3">
              <p className="font-semibold text-violet-700 dark:text-violet-400 mb-1">Credentialing checklist</p>
              <ul className="space-y-1 text-foreground/80">
                <li>✓ Active Ohio APRN-CNP license (psychiatric population focus)</li>
                <li>✓ PMHNP-BC certification (ANCC)</li>
                <li>✓ DEA registration (Schedule II–V) + Ohio CTP</li>
                <li>✓ NPI Type 1 (individual) — apply at <span className="font-mono">nppes.cms.hhs.gov</span></li>
                <li>✓ CAQH ProView profile (re-attest every 120 days)</li>
                <li>✓ Collaborating physician agreement (Ohio APRN requirement)</li>
                <li>✓ Malpractice $1M / $3M minimum</li>
              </ul>
            </div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">Typical comp & demand</p>
              <ul className="space-y-1 text-foreground/80">
                <li>💰 Hourly: <strong>$55–$90/hr</strong> (1099) or <strong>$120K–$180K</strong> salary</li>
                <li>📈 Telehealth-friendly — high demand for I/DD populations</li>
                <li>🧠 Bills via MCO/Medicare (NOT DODD waiver)</li>
                <li>⏱ Avg visit: 15–30 min med-management, 60 min intake</li>
                <li>🎯 Productivity benchmark: 12–18 patients/day</li>
              </ul>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-4 font-semibold">CPT Code</th>
                  <th className="py-2 pr-4 font-semibold">Description</th>
                  <th className="py-2 pr-4 font-semibold">Est. Rate</th>
                  <th className="py-2 font-semibold">Payer</th>
                </tr>
              </thead>
              <tbody>
                {PMHNP_CODES.map((c) => (
                  <tr key={c.code} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-mono font-bold text-violet-600">{c.code}</td>
                    <td className="py-2 pr-4">{c.description}</td>
                    <td className="py-2 pr-4"><Badge variant="secondary">{c.rate}</Badge></td>
                    <td className="py-2 text-muted-foreground text-xs">{c.payer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs space-y-1">
            <p className="font-semibold text-amber-700 dark:text-amber-400">⚠ Ohio-specific notes</p>
            <p>• Add-on therapy codes (+90833 / +90836 / +90838) MUST be billed with an E/M code on the same day — never standalone.</p>
            <p>• Ohio Medicaid requires the <strong>SA modifier</strong> when an NP bills independently (not "incident-to").</p>
            <p>• OhioRISE (Aetna) handles behavioral-health-intensive Medicaid kids — credential separately.</p>
          </div>
        </div>
      </CollapsibleSection>

      {/* CPT Codes */}
      <CollapsibleSection
        icon={<FileText className="h-5 w-5 text-primary" />}
        title="NP Billing Codes (CPT — bill via MCO/ODM)"
        description="Standard Evaluation & Management codes Nurse Practitioners use. Rates are Ohio Medicaid estimates; MCO contracts vary."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4 font-semibold">Code</th>
                <th className="py-2 pr-4 font-semibold">Description</th>
                <th className="py-2 pr-4 font-semibold">Est. Rate</th>
                <th className="py-2 font-semibold">Payer</th>
              </tr>
            </thead>
            <tbody>
              {CPT_CODES.map((c) => (
                <tr key={c.code} className="border-b last:border-0">
                  <td className="py-2 pr-4 font-mono font-bold text-primary">{c.code}</td>
                  <td className="py-2 pr-4">{c.description}</td>
                  <td className="py-2 pr-4"><Badge variant="secondary">{c.rate}</Badge></td>
                  <td className="py-2 text-muted-foreground text-xs">{c.payer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-3">NPs bill at <strong>85% of the physician fee schedule</strong> when not "incident-to" a physician.</p>
      </CollapsibleSection>

      {/* Nursing HCPCS */}
      <CollapsibleSection
        icon={<FileText className="h-5 w-5 text-emerald-500" />}
        title="Nursing Codes (HCPCS — DODD Waiver / Home Health)"
        description="RN/LPN visits authorized on the ISP. Requires nursing service line on the waiver."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4 font-semibold">Code</th>
                <th className="py-2 pr-4 font-semibold">Description</th>
                <th className="py-2 pr-4 font-semibold">Est. Rate</th>
                <th className="py-2 font-semibold">Payer</th>
              </tr>
            </thead>
            <tbody>
              {NURSING_HCPCS.map((c) => (
                <tr key={c.code} className="border-b last:border-0">
                  <td className="py-2 pr-4 font-mono font-bold text-emerald-600">{c.code}</td>
                  <td className="py-2 pr-4">{c.description}</td>
                  <td className="py-2 pr-4"><Badge variant="secondary">{c.rate}</Badge></td>
                  <td className="py-2 text-muted-foreground text-xs">{c.payer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CollapsibleSection>

      {/* PNM Enrollment */}
      <CollapsibleSection
        icon={<CheckCircle2 className="h-5 w-5 text-indigo-500" />}
        title="Step-by-Step: NP Enrollment in Ohio"
      >
        <div className="text-sm space-y-3">
          <ol className="list-decimal list-inside space-y-2">
            <li><strong>Get an NPI</strong> at <a href="https://nppes.cms.hhs.gov" target="_blank" rel="noopener noreferrer" className="text-primary underline">NPPES</a> (Type 1 individual + Type 2 if you own a practice).</li>
            <li><strong>Verify your APRN-CNP license</strong> + Certificate to Prescribe (CTP) on the Ohio Board of Nursing portal.</li>
            <li><strong>Enroll in Ohio Medicaid via PNM</strong> — Provider Type 72 (Nurse Practitioner). Takes 30-60 days.</li>
            <li><strong>Complete CAQH ProView</strong> profile — required by all 6 MCOs. Re-attest every 120 days.</li>
            <li><strong>Contract with each MCO</strong> separately (CareSource, Buckeye, Molina, UHC, AmeriHealth, Anthem, Aetna OhioRISE).</li>
            <li><strong>Submit claims</strong> through PNM (FFS, replaces MITS) or each MCO's portal/clearinghouse (837P format).</li>
          </ol>
        </div>
      </CollapsibleSection>

      {/* Portals */}
      <CollapsibleSection
        icon={<ExternalLink className="h-5 w-5 text-sky-500" />}
        title="Enrollment, Credentialing & MCO Portals"
        description="Click any link to open in a new tab."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Enrollment & Credentialing</h4>
            <div className="space-y-2">
              {PORTALS.map((p) => (
                <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="block p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{p.name}</span>
                    <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{p.description}</p>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2">Ohio Medicaid MCO Provider Portals</h4>
            <p className="text-xs text-muted-foreground mb-2">Contract & credential with each separately.</p>
            <div className="space-y-2">
              {MCO_PORTALS.map((p) => (
                <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition">
                  <span className="font-medium text-sm">{p.name}</span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleSection>

      <p className="text-xs text-muted-foreground text-center">
        Rates are estimates based on publicly available Ohio Medicaid fee schedules. Always verify current rates with ODM and your MCO contracts.
      </p>
    </div>
  );
}
