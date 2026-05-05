import { useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stethoscope, ExternalLink, AlertTriangle, CheckCircle2, FileText, ChevronDown, ChevronUp, Receipt, XCircle, BookOpen } from "lucide-react";
import { BILLING_GLOSSARY, BILLING_SCENARIO_LABELS } from "@/complianceContent";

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
  defaultOpen = false,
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

type PayerMode = "waiver" | "mco";
type VisitMode = "in-person" | "telehealth";

export default function NursingBillingPage() {
  const [payerMode, setPayerMode] = useState<PayerMode>("waiver");
  const [visitMode, setVisitMode] = useState<VisitMode>("in-person");
  const isWaiver = payerMode === "waiver";
  const isTele = visitMode === "telehealth";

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

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs space-y-4">
            <p className="font-semibold text-sm text-amber-700 dark:text-amber-400">⚠ Ohio-specific rules — Definitions & How To Bill Correctly</p>

            {/* Rule 1: Add-on therapy codes */}
            <div className="space-y-2 pb-3 border-b border-amber-500/20">
              <p className="font-semibold text-foreground">1. Add-on therapy codes (+90833 / +90836 / +90838) — never standalone</p>
              <p className="text-foreground/80">
                <strong>Definition:</strong> CPT codes prefixed with "+" are <em>add-ons</em> — they describe additional time/work performed during a primary service. They have no independent reimbursement value and CMS will deny any claim where they appear alone.
              </p>
              <ul className="list-disc pl-5 space-y-0.5 text-foreground/80">
                <li><code>+90833</code> = 30 min psychotherapy with E/M (16-37 min)</li>
                <li><code>+90836</code> = 45 min psychotherapy with E/M (38-52 min)</li>
                <li><code>+90838</code> = 60 min psychotherapy with E/M (53+ min)</li>
              </ul>
              <p className="font-semibold text-foreground mt-1">How to bill correctly:</p>
              <ol className="list-decimal pl-5 space-y-0.5 text-foreground/80">
                <li>Bill a primary E/M code first (<code>99212-99215</code> for est. patients, or <code>90792</code> for psych eval).</li>
                <li>Add the +9083x code on the <strong>same claim line / same date of service</strong>.</li>
                <li>Document the E/M and the therapy as <strong>separate notes</strong>: medical management for the E/M, therapy content + technique + minutes for the +9083x.</li>
                <li>Time spent on therapy must NOT overlap or be double-counted with E/M time.</li>
              </ol>
              <p className="text-foreground/80"><strong>Example:</strong> <code>99214 + +90833</code> on 5/12/2026 → ~$197 ($131 + $66) from Ohio Medicaid MCO.</p>
            </div>

            {/* Rule 2: SA modifier */}
            <div className="space-y-2 pb-3 border-b border-amber-500/20">
              <p className="font-semibold text-foreground">2. SA modifier — required when an NP bills independently (not "incident-to")</p>
              <p className="text-foreground/80">
                <strong>Definition:</strong> The <code>SA</code> modifier tells Ohio Medicaid that a Nurse Practitioner (or CNS/CNM) personally rendered the service under their own NPI, without a supervising physician physically present in the office suite. Without SA, the claim may be denied or paid at 85% as if it were physician-billed.
              </p>
              <p className="font-semibold text-foreground mt-1">How to bill correctly:</p>
              <ol className="list-decimal pl-5 space-y-0.5 text-foreground/80">
                <li>Confirm the rendering provider is the NP (not the MD).</li>
                <li>Use the <strong>NP's individual NPI</strong> in box 24J of the CMS-1500 (or the rendering loop on 837P).</li>
                <li>Append <code>SA</code> as the first modifier on every CPT/HCPCS line.</li>
                <li>If telehealth, stack modifiers: <code>SA</code> + <code>95</code> (sync AV) or <code>93</code> (audio-only behavioral health).</li>
                <li>Do NOT use SA when billing incident-to (MD physically on-site, MD initiated POC, established patient) — use the MD's NPI with no SA instead.</li>
              </ol>
              <p className="text-foreground/80"><strong>Quick test:</strong> Was a supervising MD physically in the office suite the whole visit? <strong>No</strong> → bill independent w/ SA. <strong>Yes</strong> → can bill incident-to under MD NPI at 100% (no SA).</p>
            </div>

            {/* Rule 3: OhioRISE */}
            <div className="space-y-2">
              <p className="font-semibold text-foreground">3. OhioRISE (Aetna) — separate credentialing for behavioral-health-intensive Medicaid kids</p>
              <p className="text-foreground/80">
                <strong>Definition:</strong> OhioRISE is a specialty managed care plan administered by <strong>Aetna Better Health of Ohio</strong>. It carves out behavioral-health-intensive Medicaid services for children &amp; youth (ages 0-20) with the most complex needs (multi-system involvement, recent inpatient psych, MRSS referrals, etc.). It is <strong>separate</strong> from standard Medicaid MCOs (CareSource, Molina, Buckeye, UHC, Anthem) — being credentialed with them does NOT enroll you with OhioRISE.
              </p>
              <p className="font-semibold text-foreground mt-1">How to credential &amp; bill correctly:</p>
              <ol className="list-decimal pl-5 space-y-0.5 text-foreground/80">
                <li><strong>Credential separately:</strong> Apply at <a href="https://www.aetnabetterhealth.com/ohio/providers.html" target="_blank" rel="noopener noreferrer" className="text-sky-600 hover:underline">Aetna Better Health Ohio Providers portal</a> → "Join Our Network" → submit Ohio Medicaid PNM ID + CAQH.</li>
                <li><strong>Verify enrollment</strong> via Ohio MITS eligibility — kids enrolled in OhioRISE will show "OhioRISE" as the assigned plan, NOT a standard MCO.</li>
                <li><strong>Submit claims</strong> directly to Aetna Better Health Ohio (Payer ID 128OH or via Availity), NOT to the kid's prior MCO.</li>
                <li><strong>Authorizations:</strong> Many BH services (CPST, IHBT, MRSS, Therapeutic Foster Care) require OhioRISE prior auth; standard MCO auths do not transfer.</li>
                <li><strong>Care coordination:</strong> Each OhioRISE-enrolled child has a Care Management Entity (CME) — coordinate POC and progress with them.</li>
              </ol>
              <p className="text-foreground/80"><strong>Common pitfall:</strong> Billing PMHNP services (90792, +90833, 99214) for an OhioRISE-enrolled child to CareSource or Molina → claim rejects with "patient not enrolled with this payer." Always re-check eligibility before each visit.</p>
            </div>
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

      {/* Demo Billing Scenarios */}
      <CollapsibleSection
        icon={<Receipt className="h-5 w-5 text-emerald-500" />}
        title="Demo Billing Scenarios — Worked Examples"
        description="Real-world claim walk-throughs. Toggle assumptions below to see how the code path changes."
        variant="feature"
        className="border-emerald-500/40"
      >
        {/* Assumption Toggles */}
        <div className="mb-4 p-3 rounded-lg border bg-muted/30 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assumptions:</span>
          <div className="inline-flex rounded-md border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setPayerMode("waiver")}
              className={`px-3 py-1 text-xs rounded ${isWaiver ? "bg-emerald-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
            >
              DODD Waiver
            </button>
            <button
              type="button"
              onClick={() => setPayerMode("mco")}
              className={`px-3 py-1 text-xs rounded ${!isWaiver ? "bg-sky-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
            >
              Medicaid MCO
            </button>
          </div>
          <div className="inline-flex rounded-md border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setVisitMode("in-person")}
              className={`px-3 py-1 text-xs rounded ${!isTele ? "bg-violet-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
            >
              In-Person
            </button>
            <button
              type="button"
              onClick={() => setVisitMode("telehealth")}
              className={`px-3 py-1 text-xs rounded ${isTele ? "bg-rose-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
            >
              Telehealth
            </button>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            Showing: <strong className="text-foreground">{isWaiver ? "DODD Waiver" : "Medicaid MCO"}</strong> · <strong className="text-foreground">{isTele ? "Telehealth" : "In-Person"}</strong>
          </span>
        </div>

        {/* Mode-Aware Warning Panel */}
        {(() => {
          const warnings: { scenario: string; reason: string }[] = [];
          if (isWaiver) {
            warnings.push({ scenario: "Scenario 2 (PMHNP psych eval)", reason: "Psych eval (90792) is NOT a DODD waiver service — bill to MCO behavioral health instead." });
            warnings.push({ scenario: "Scenario 3 (E&M 99214)", reason: "Office E&M codes are billed to medical Medicaid/MCO, not the DODD waiver." });
            warnings.push({ scenario: "Scenario 5 (NP follow-up)", reason: "NP office visits aren't a waiver service — switch to MCO mode for the correct path." });
          }
          if (isTele) {
            warnings.push({ scenario: "Scenario 1 (RN nursing visit)", reason: "Most waiver nursing tasks (med admin, wound care, EVV) require in-person delivery; telehealth is limited to assessment/teaching." });
            warnings.push({ scenario: "Scenario 4 (Medicare home health)", reason: "PDGM LUPA visits must be in-person — telehealth doesn't substitute for billable home-health visits." });
          }

          if (warnings.length === 0) {
            return (
              <div className="mb-4 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300">All 5 scenarios apply under current assumptions</p>
                  <p className="text-xs text-foreground/70 mt-0.5">
                    {isWaiver ? "DODD Waiver" : "Medicaid MCO"} · {isTele ? "Telehealth" : "In-Person"} — every scenario below shows a valid code path.
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div className="mb-4 p-3 rounded-lg border border-amber-500/40 bg-amber-500/10">
              <div className="flex items-start gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-amber-800 dark:text-amber-200">
                    {warnings.length} scenario{warnings.length > 1 ? "s" : ""} limited or disabled under current assumptions
                  </p>
                  <p className="text-xs text-foreground/70 mt-0.5">
                    Showing: <strong>{isWaiver ? "DODD Waiver" : "Medicaid MCO"}</strong> · <strong>{isTele ? "Telehealth" : "In-Person"}</strong>. Toggle above to see the standard code path.
                  </p>
                </div>
              </div>
              <ul className="space-y-1 pl-7">
                {warnings.map((w, i) => (
                  <li key={i} className="text-xs text-foreground/80">
                    <strong className="text-amber-700 dark:text-amber-300">{w.scenario}:</strong> {w.reason}
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}

        <div className="space-y-4">
          {/* Scenario 1: RN Nursing visit */}
          <div id="scenario-1" className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 scroll-mt-24 transition-shadow target:ring-4 target:ring-emerald-400/60">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-emerald-600">Scenario 1</Badge>
              <h4 className="font-semibold text-sm">RN nursing visit — weekly med setup (60 min)</h4>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              <strong>Setting:</strong> {isTele ? "Telehealth nursing check-in (limited — most hands-on tasks require in-person)." : "Individual's home, skilled nursing authorized."}
            </p>
            {isWaiver ? (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li><strong>Bill:</strong> <code>T1002 × 4 units</code> (RN, 15 min each = 60 min){isTele && <> + <code>GT</code> modifier (audio/video, where allowed)</>}</li>
                <li><strong>Payer:</strong> ODM via MITS (DODD waiver claim — NOT MCO)</li>
                <li><strong>Modifier:</strong> <code>U1</code> if county wage add-on applies{isTele && <>; <code>GT</code> for telehealth</>}</li>
                <li><strong>Auth:</strong> ISP-authorized units; SSA approval required</li>
                <li><strong>Est. payment:</strong> ~$36-52 ($9-13 × 4 units)</li>
                {isTele && <li className="text-amber-700 dark:text-amber-400"><strong>⚠ Caution:</strong> Most DODD waiver nursing tasks (med admin, wound care, EVV check-in) require in-person delivery. Telehealth limited to assessment/teaching only.</li>}
              </ul>
            ) : (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li><strong>Bill:</strong> <code>99214</code> (NP E&amp;M, 30-39 min) — MCO doesn't pay T1002 for outpatient nursing</li>
                <li><strong>Payer:</strong> Ohio Medicaid MCO (CareSource, Molina, Buckeye, UHC, AmeriHealth Caritas)</li>
                <li><strong>Modifier:</strong> <code>SA</code> (NP independent){isTele && <> + <code>95</code> (synchronous AV) + POS <code>10</code></>}</li>
                <li><strong>Est. payment:</strong> ~$131{isTele && " (parity with in-person under Ohio rules)"}</li>
                <li><strong>Note:</strong> If patient is dual-eligible &amp; on a waiver, T-codes still go to ODM separately.</li>
              </ul>
            )}
          </div>

          {/* Scenario 2: PMHNP psych eval */}
          <div id="scenario-2" className="p-4 rounded-lg border border-violet-500/30 bg-violet-500/5 scroll-mt-24 transition-shadow target:ring-4 target:ring-violet-400/60">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-violet-600">Scenario 2</Badge>
              <h4 className="font-semibold text-sm">PMHNP-BC — New psych eval + 30 min therapy add-on</h4>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              <strong>Setting:</strong> {isTele ? "Video psych intake from NP's office to patient's home." : "In-office outpatient mental health intake."}
            </p>
            {isWaiver ? (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li className="text-amber-700 dark:text-amber-400"><strong>⚠ Heads up:</strong> Psych eval (90792) is NOT a DODD waiver service. Bill it to MCO/Medicaid behavioral health, not ODM waiver.</li>
                <li><strong>Switch to MCO mode</strong> above to see the correct code path.</li>
              </ul>
            ) : (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li><strong>Bill:</strong> <code>90792</code> (psych eval w/ medical) + <code>+90833</code> (30 min therapy add-on)</li>
                <li><strong>Modifier:</strong> <code>SA</code> (NP independent — Ohio Medicaid){isTele && <> + <code>95</code> (synchronous AV) + POS <code>10</code></>}</li>
                <li><strong>Payer:</strong> Ohio Medicaid MCO, or <strong>OhioRISE (Aetna)</strong> for behavioral-health-intensive kids</li>
                <li><strong>Est. payment:</strong> ~$251 ($185 + $66){isTele && " (parity)"}</li>
                <li><strong>Documentation:</strong> DSM-5 dx, MSE, med plan, separate therapy note for +90833</li>
                {isTele && <li><strong>Audio-only?</strong> Use <code>93</code> modifier instead of <code>95</code> for behavioral health phone-only visits.</li>}
              </ul>
            )}
          </div>

          {/* Scenario 3: Established E&M */}
          <div id="scenario-3" className="p-4 rounded-lg border border-sky-500/30 bg-sky-500/5 scroll-mt-24 transition-shadow target:ring-4 target:ring-sky-400/60">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-sky-600">Scenario 3</Badge>
              <h4 className="font-semibold text-sm">Established patient E&amp;M — moderate complexity (35 min)</h4>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              <strong>Setting:</strong> NP follow-up{isTele ? ", video visit" : ", in-office"}.
            </p>
            {isWaiver ? (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li className="text-amber-700 dark:text-amber-400"><strong>⚠ Heads up:</strong> E&amp;M codes (99214) are billed to medical Medicaid/MCO, not the DODD waiver.</li>
                <li><strong>Switch to MCO mode</strong> above to see the correct code path.</li>
              </ul>
            ) : (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li><strong>Bill:</strong> <code>99214</code> (established, moderate, 30-39 min)</li>
                <li><strong>Modifier:</strong> <code>SA</code> if NP not billing incident-to{isTele && <> + <code>95</code> (synchronous AV)</>}</li>
                <li><strong>Place of Service:</strong> {isTele ? <><code>10</code> (patient home) or <code>02</code> (other)</> : <><code>11</code> (office)</>}</li>
                <li><strong>Payer:</strong> Ohio Medicaid MCO</li>
                <li><strong>Est. payment:</strong> ~$131{isTele && " (telehealth parity)"}</li>
                {!isTele && <li><strong>Tip:</strong> If MD on-site &amp; supervising, bill incident-to under MD NPI at 100% (no SA).</li>}
              </ul>
            )}
          </div>

          {/* Scenario 4: Home Health Medicare */}
          <div id="scenario-4" className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5 scroll-mt-24 transition-shadow target:ring-4 target:ring-amber-400/60">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-amber-600">Scenario 4</Badge>
              <h4 className="font-semibold text-sm">Home Health skilled nursing visit (Medicare)</h4>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              <strong>Setting:</strong> Medicare-certified home health agency, post-discharge wound care.
            </p>
            <ul className="text-sm space-y-1 list-disc pl-5">
              <li><strong>Bill:</strong> <code>G0299</code> (RN visit, home health) — bundled into PDGM episode</li>
              <li><strong>Payer:</strong> Medicare Part A via PDGM 30-day episode (independent of waiver/MCO toggle)</li>
              <li><strong>Auth:</strong> Physician F2F encounter within 90 days prior / 30 days after SOC</li>
              <li><strong>Est. payment:</strong> Episode-based (~$1,800-3,500 per 30-day period, case-mix adjusted)</li>
              <li><strong>Documentation:</strong> OASIS-E1, 485 plan of care signed by MD, visit notes</li>
              {isTele && <li className="text-amber-700 dark:text-amber-400"><strong>⚠ Note:</strong> Medicare home health LUPA visits must be in-person to count; telehealth doesn't substitute for billable visits under PDGM.</li>}
            </ul>
          </div>

          {/* Scenario 5: NP visit (mode-aware) */}
          <div id="scenario-5" className="p-4 rounded-lg border border-rose-500/30 bg-rose-500/5 scroll-mt-24 transition-shadow target:ring-4 target:ring-rose-400/60">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-rose-600">Scenario 5</Badge>
              <h4 className="font-semibold text-sm">NP established patient visit (20 min)</h4>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              <strong>Setting:</strong> {isTele ? "Video visit from NP's office to patient's home." : "In-office NP follow-up."}
            </p>
            {isWaiver ? (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li className="text-amber-700 dark:text-amber-400"><strong>⚠ Heads up:</strong> NP office visits aren't a DODD waiver service. Bill to MCO/Medicaid medical.</li>
                <li><strong>Switch to MCO mode</strong> above for the correct code path.</li>
              </ul>
            ) : (
              <ul className="text-sm space-y-1 list-disc pl-5">
                <li><strong>Bill:</strong> <code>99213</code> (established, low complexity, 20-29 min)</li>
                <li><strong>Place of Service:</strong> {isTele ? <><code>10</code> (patient home) or <code>02</code> (other)</> : <><code>11</code> (office)</>}</li>
                <li><strong>Modifier:</strong> {isTele ? <><code>95</code> (synchronous AV) + <code>SA</code> if NP independent</> : <><code>SA</code> if NP independent</>}</li>
                <li><strong>Payer:</strong> Ohio Medicaid MCO {isTele && <>(audio-only allowed for behavioral health w/ <code>93</code> modifier)</>}</li>
                <li><strong>Est. payment:</strong> ~$92{isTele && " (parity with in-person)"}</li>
              </ul>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* Quick Billing Glossary */}
      <CollapsibleSection
        icon={<BookOpen className="h-5 w-5 text-indigo-500" />}
        title="Quick Billing Glossary"
        description="Key terms used in the scenarios above — plain-English definitions."
        variant="feature"
        className="border-indigo-500/40"
      >
        {(() => {
          const jumpToScenario = (id: string) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            el.classList.add("ring-4", "ring-offset-2", "ring-amber-400");
            window.setTimeout(() => {
              el.classList.remove("ring-4", "ring-offset-2", "ring-amber-400");
            }, 2000);
          };

          return (
            <div className="grid md:grid-cols-2 gap-3">
              {BILLING_GLOSSARY.map((g) => (
                <div key={g.term} className="p-3 rounded-lg border border-indigo-500/20 bg-indigo-500/5">
                  <div className="flex items-start gap-2 mb-1">
                    <code className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded">
                      {g.term}
                    </code>
                  </div>
                  <p className="text-xs text-foreground/80 leading-relaxed">{g.def}</p>
                  {g.scenarios.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">See:</span>
                      {g.scenarios.map((sid) => (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => jumpToScenario(sid)}
                          className="text-[11px] px-2 py-0.5 rounded border border-indigo-400/40 bg-background hover:bg-indigo-500/10 hover:border-indigo-500 text-indigo-700 dark:text-indigo-300 transition"
                        >
                          {BILLING_SCENARIO_LABELS[sid]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })()}
      </CollapsibleSection>

      <CollapsibleSection
        icon={<XCircle className="h-5 w-5 text-rose-500" />}
        title="Pitfalls to Avoid — Common Billing Errors"
        description="The denial reasons we see most often across DODD, Medicaid, MCO, and Medicare claims."
        variant="feature"
        className="border-rose-500/40"
      >
        <div className="space-y-3">
          {[
            {
              title: "Billing add-on therapy codes standalone",
              detail: "+90833, +90836, +90838 MUST be billed with an E&M code (99212-99215 or 90792) on the same date of service. Standalone submission = automatic denial.",
            },
            {
              title: "Missing SA modifier on independent NP claims",
              detail: "Ohio Medicaid requires SA when an NP bills independently (not incident-to a physician). Forgetting it underpays at 85% or triggers a recoup.",
            },
            {
              title: "Incident-to billed when MD wasn't on-site",
              detail: "Incident-to requires the supervising physician to be physically present in the office suite. Telephone supervision doesn't count. This is a top OIG audit target.",
            },
            {
              title: "DODD waiver T-codes billed to MCO instead of ODM",
              detail: "T1002/T1003/T1001 for IO Waiver go to ODM via MITS — NOT to managed care plans. Wrong payer = denial + delayed cash.",
            },
            {
              title: "Double-billing nursing under waiver AND State Plan",
              detail: "If you bill T1002 (waiver) for the same time you billed G0299 (home health Medicare), it's a duplicate. Pick one funding source per visit.",
            },
            {
              title: "EVV check-in/out missing or outside service window",
              detail: "Ohio requires EVV for waiver nursing (T1001-T1003). No EVV = claim rejected at MITS edit. Missed clock-out auto-shortens the unit count.",
            },
            {
              title: "Time documentation doesn't match units billed",
              detail: "T1002 is per 15-minute unit. A 50-minute visit = 3 units (rounded), not 4. CMS 8-minute rule: only bill an additional unit if ≥8 min into it.",
            },
            {
              title: "Place-of-service code wrong on telehealth",
              detail: "Use POS 10 (patient home) or POS 02 (other), NOT POS 11 (office). Wrong POS triggers MCO recoups even when modifier 95 is present.",
            },
            {
              title: "Missing physician 485 / F2F for home health",
              detail: "G0299/G0300 require a signed plan of care (485) and physician F2F encounter. CMS will deny the entire 30-day PDGM episode if missing.",
            },
            {
              title: "Billing PMHNP services without OhioRISE credential (kids)",
              detail: "Behavioral-health-intensive Medicaid kids are carved into OhioRISE (Aetna). You must credential separately or claims route to the wrong payer.",
            },
            {
              title: "Not tracking MCO-specific timely filing windows",
              detail: "CareSource: 365 days. Molina: 365 days. Buckeye: 180 days. UnitedHealthcare: 90 days. Miss the window = write-off.",
            },
            {
              title: "Charging waiver units beyond ISP authorization",
              detail: "If ISP authorizes 8 hrs/wk of T1002 and you bill 10, the overage is denied AND can trigger a county board compliance review.",
            },
          ].map((pitfall, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg border border-rose-500/20 bg-rose-500/5">
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm">{pitfall.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{pitfall.detail}</p>
              </div>
            </div>
          ))}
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
