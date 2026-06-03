import { Helmet } from "react-helmet-async";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, HelpCircle } from "lucide-react";

type FAQ = { q: string; a: string; sources?: { label: string; url: string }[] };

const FAQS: { group: string; items: FAQ[] }[] = [
  {
    group: "Moratorium Basics",
    items: [
      {
        q: "What exactly is the Ohio Medicaid new provider moratorium?",
        a: "Under CMS-6101-N and 42 CFR § 455.470, the Ohio Department of Medicaid (ODM) implemented a 6-month moratorium that pauses new enrollments for specific Medicaid provider types. It took effect May 14, 2026 and runs through November 14, 2026, unless CMS authorizes an extension.",
        sources: [
          { label: "ODM Moratorium Bulletin (PDF)", url: "https://dam.assets.ohio.gov/image/upload/medicaid.ohio.gov/Home/Home%20Health/ODM-Statewide_NP_Moratorium-V2.pdf" },
        ],
      },
      {
        q: "Why did Ohio pause new provider applications?",
        a: "The stated purpose is to support oversight, strengthen program integrity, and evaluate provider capacity within the Medicaid program. It follows Governor DeWine's May 13, 2026 announcement of expanded Medicaid fraud prevention initiatives focused on home health and hospice.",
      },
      {
        q: "How long is the pause and could it be extended?",
        a: "The moratorium is in effect from May 14, 2026 through November 14, 2026 — a 6-month window. CMS may authorize an extension; providers should plan for the possibility that reopening could be delayed.",
      },
    ],
  },
  {
    group: "Who Is Impacted",
    items: [
      {
        q: "Which provider types are affected?",
        a: "The moratorium applies to these Provider Network Management (PNM) types: 16 – Other Accredited Home Health Agency; 25 – Non-Agency Personal Care Aide; 26 – Non-Agency Home Care Attendant; 38 – Private Duty Nurse (RN and LPN); 44 – Hospice; 45 – Waivered Services Organization; 55 – Waivered Services Individual; 60 – Medicare Certified Home Health Agency.",
      },
      {
        q: "Does this affect DODD waiver providers?",
        a: "Yes. Types 45 (Waivered Services Organization) and 55 (Waivered Services Individual) include DODD waiver providers enrolled through ODM's PNM module. New DODD provider certification applications that require Medicaid enrollment are effectively paused during this window.",
      },
      {
        q: "What about provider types not on the list?",
        a: "Provider types not listed (for example, many outpatient and clinic types) are not subject to this moratorium and can continue to enroll normally.",
      },
    ],
  },
  {
    group: "Existing Providers",
    items: [
      {
        q: "Can existing providers keep operating?",
        a: "Yes. Existing enrolled providers continue operating without interruption unless otherwise instructed. You can keep submitting prior authorizations, complete revalidation if due, and update demographics in the PNM self-service portal. No new service locations will be added during the moratorium.",
      },
      {
        q: "Can existing providers add a new specialty or location?",
        a: "You may request an additional specialty by emailing Medicaid_Provider_Update@medicaid.ohio.gov. New service locations cannot be added during the moratorium.",
      },
      {
        q: "Can Managed Care Entities (MCEs) contract with us?",
        a: "MCEs may contract with providers who completed enrollment and have an active ODM provider agreement effective on or before May 13, 2026. MCEs can confirm enrollment status directly with ODM.",
      },
      {
        q: "Are there new termination or revalidation risks for existing providers?",
        a: "Yes. Executive Order 2026-01D (signed May 18, 2026) amended OAC 5160-1-17.4, 5160-1-42, and 5160-1-17.6. ODM can now terminate providers that haven't billed Medicaid in over 1 year (down from 2), shorten the 5-year revalidation cycle for 'higher-risk' providers, and recredential at any time. Stay active and audit-ready.",
        sources: [
          { label: "Shumaker EO 2026-01D Alert", url: "https://www.shumaker.com/insight/client-alert-ohio-tightens-the-reins-on-medicaid-providers-what-you-need-to-know-about-executive-order-2026-01d/" },
        ],
      },
    ],
  },
  {
    group: "Applications, Fees & Refunds",
    items: [
      {
        q: "I submitted my application before May 14, 2026 — what happens?",
        a: "Per OAC 5160-1-17.6 paragraph (I)(10), any application for impacted provider types submitted before May 14, 2026 that ODM (or the applicable state agency) had not yet processed will be denied. You'll receive a denial notice and a refund of the application fee, if one applied.",
      },
      {
        q: "Can I reapply later?",
        a: "Yes. ODM explicitly states impacted providers are welcome to reapply once the moratorium is no longer in effect. Use the pause to complete the items you'd otherwise rush at submission.",
      },
      {
        q: "Will my DODD certification fee be refunded too?",
        a: "ODM refunds the Medicaid application fee where applicable. DODD certification fees are governed by DODD's own rules — check directly with DODD's Provider Certification team for status on any pending certification submission.",
      },
    ],
  },
  {
    group: "What To Do Right Now",
    items: [
      {
        q: "What's the smartest use of the next 6 months?",
        a: "Treat the pause as your runway: form your LLC, finalize Articles & EIN, build your OAC-compliant policy & procedure binder, complete MUI/DSP training, draft Person-Centered service documentation templates, line up county board introductions, and assemble a complete reapplication packet so you can file on Day 1 of reopening.",
      },
      {
        q: "How does FocusOS Pause Prep help?",
        a: "Pause Prep is a free 6-month roadmap that maps every task to an OAC requirement or DODD application section. You'll get the Paperwork Playbook (policies), Mock Audit System (OAC self-checks), Site Visit Prep, and a reapplication checklist — the same tools current providers use to stay audit-ready.",
      },
      {
        q: "Who do I contact at ODM with questions?",
        a: "Existing enrolled providers: Integrated Help Desk (IHD) at 1-800-686-1516 or IHD@medicaid.ohio.gov. Medicaid recipients: Consumer Hotline at 1-800-324-8680.",
      },
    ],
  },
];

const FLAT = FAQS.flatMap((g) => g.items);

export function MoratoriumFAQ() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FLAT.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section className="bg-slate-50 py-16 border-y border-slate-200">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold mb-3">
            <HelpCircle className="h-3.5 w-3.5" /> Sourced from DODD & Ohio Medicaid
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Moratorium FAQ
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Straight answers from the May 14, 2026 ODM bulletin, OAC 5160-1-17.6, and Executive Order 2026-01D.
          </p>
        </div>

        <div className="space-y-6">
          {FAQS.map((group) => (
            <Card key={group.group} className="bg-white border-slate-200">
              <CardContent className="p-6">
                <h3 className="text-sm font-bold uppercase tracking-wide text-amber-700 mb-2">
                  {group.group}
                </h3>
                <Accordion type="single" collapsible className="w-full">
                  {group.items.map((f, i) => (
                    <AccordionItem key={i} value={`${group.group}-${i}`} className="border-slate-200">
                      <AccordionTrigger className="text-left text-slate-900 hover:no-underline">
                        {f.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-slate-700">
                        <p>{f.a}</p>
                        {f.sources && f.sources.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-3">
                            {f.sources.map((s) => (
                              <a
                                key={s.url}
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 underline"
                              >
                                {s.label} <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-xs text-slate-500 text-center mt-6">
          Informational summary — not legal advice. Verify details with ODM and DODD before acting.
        </p>
      </div>
    </section>
  );
}
