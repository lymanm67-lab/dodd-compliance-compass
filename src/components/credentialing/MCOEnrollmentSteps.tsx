import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ExternalLink, ClipboardList, Phone, Mail, Clock, FileText, Volume2, Square, SkipBack, SkipForward, Gauge } from "lucide-react";
import { createNaturalUtterance, stopSpeaking } from "@/lib/speechUtils";

interface MCOEnrollmentPlan {
  id: string;
  name: string;
  portalUrl: string;
  enrollmentUrl: string;
  phone: string;
  email?: string;
  timeline: string;
  prerequisites: string[];
  steps: string[];
  tips?: string[];
}

const ENROLLMENT_PLANS: MCOEnrollmentPlan[] = [
  {
    id: "buckeye",
    name: "Buckeye Health Plan",
    portalUrl: "https://www.buckeyehealthplan.com/providers.html",
    enrollmentUrl: "https://www.buckeyehealthplan.com/providers/become-a-provider.html",
    phone: "1-866-246-4358",
    email: "OHProviderRelations@centene.com",
    timeline: "60–90 days",
    prerequisites: [
      "Active Ohio Medicaid ID (PNM enrollment)",
      "NPI Type 1 (individual) and Type 2 (group)",
      "CAQH ProView profile attested within 120 days",
      "W-9, liability insurance ($1M/$3M), Ohio license",
    ],
    steps: [
      "Open the Buckeye 'Become a Provider' page and submit the Provider Interest Form.",
      "Wait for the contracting packet emailed by Provider Relations (3–5 business days).",
      "Complete the Provider Agreement, W-9, and Disclosure of Ownership forms.",
      "Authorize Buckeye to access your CAQH ProView profile.",
      "Submit packet via secure email; track status with the assigned credentialing rep.",
      "On approval, receive welcome letter with effective date and Buckeye Provider ID.",
    ],
    tips: ["Centene processes Buckeye + Ambetter together — request both contracts at once if applicable."],
  },
  {
    id: "caresource",
    name: "CareSource",
    portalUrl: "https://www.caresource.com/providers/",
    enrollmentUrl: "https://www.caresource.com/providers/tools-resources/join-our-network/ohio/",
    phone: "1-800-488-0134",
    timeline: "45–90 days",
    prerequisites: [
      "Ohio Medicaid PNM enrollment complete",
      "CAQH ProView active and attested",
      "NPI, taxonomy code, and licensure on file",
    ],
    steps: [
      "Visit 'Join Our Network — Ohio' on CareSource.com.",
      "Submit the online Network Participation Request (NPR) form.",
      "Receive contract via DocuSign; review rate exhibit and sign.",
      "CareSource pulls credentialing data from CAQH automatically.",
      "Credentialing Committee reviews monthly — expect decision in 30–60 days.",
      "Get effective date and CareSource Provider ID via Provider Relations email.",
    ],
    tips: ["CareSource is Ohio's largest Medicaid MCO — prioritize this enrollment first."],
  },
  {
    id: "molina",
    name: "Molina Healthcare",
    portalUrl: "https://www.molinahealthcare.com/providers/",
    enrollmentUrl: "https://www.molinahealthcare.com/providers/oh/medicaid/forms/contracting.aspx",
    phone: "1-855-322-4079",
    timeline: "60–120 days",
    prerequisites: [
      "Ohio Medicaid ID active",
      "CAQH ProView profile shared with Molina",
      "Site visit readiness (Molina often requires on-site review)",
    ],
    steps: [
      "Submit Letter of Interest via the Molina Ohio Contracting page.",
      "Complete the Provider Information Form (PIF) emailed by the contracting team.",
      "Sign the Participating Provider Agreement (PPA) and rate sheet.",
      "Coordinate site visit (in-person or virtual) with Molina's QI team.",
      "Credentialing review (45–60 days) using CAQH data.",
      "Receive Welcome Packet with Provider ID and load date.",
    ],
    tips: ["Be ready for the site visit — denied or delayed visits are the #1 cause of slow Molina enrollment."],
  },
  {
    id: "uhc",
    name: "UnitedHealthcare Community Plan",
    portalUrl: "https://www.uhccommunityplan.com/oh/providers",
    enrollmentUrl: "https://www.uhcprovider.com/en/new-user.html",
    phone: "1-800-895-2017",
    timeline: "60–90 days",
    prerequisites: [
      "UHC One Healthcare ID account",
      "Active Ohio Medicaid enrollment",
      "CAQH ProView profile attested",
    ],
    steps: [
      "Create or log into your One Healthcare ID at uhcprovider.com.",
      "Use the 'Request Participation' tool — select Ohio Community Plan (Medicaid).",
      "Complete the online demographic form and upload W-9 + license.",
      "UHC pulls credentialing data from CAQH; expect 30–45 day primary source verification.",
      "Receive contract via DocuSign; review fee schedule before signing.",
      "Effective date typically 1st of the month following final approval.",
    ],
  },
  {
    id: "aetna",
    name: "Aetna Better Health of Ohio",
    portalUrl: "https://www.aetnabetterhealth.com/ohio/providers",
    enrollmentUrl: "https://www.aetnabetterhealth.com/ohio/providers/join-network",
    phone: "1-855-364-0974",
    email: "OHContracting@aetna.com",
    timeline: "60–90 days",
    prerequisites: [
      "Ohio Medicaid ID + NPI active",
      "CAQH attested within 120 days",
      "Aetna provider portal account (Availity)",
    ],
    steps: [
      "Submit Network Interest Form on the Aetna Ohio 'Join Network' page.",
      "Receive contracting packet from OHContracting@aetna.com.",
      "Return signed agreement, W-9, and disclosure forms.",
      "Aetna verifies via CAQH and primary source verification.",
      "On approval, register on Availity for claims and eligibility access.",
      "Welcome letter confirms effective date and Aetna Provider ID.",
    ],
    tips: ["Aetna uses Availity as their portal — set up your Availity account in parallel to save time."],
  },
  {
    id: "amerihealth",
    name: "AmeriHealth Caritas Ohio",
    portalUrl: "https://www.amerihealthcaritasoh.com/provider/",
    enrollmentUrl: "https://www.amerihealthcaritasoh.com/provider/resources/join.aspx",
    phone: "1-833-764-8070",
    email: "OHProviderNetwork@amerihealthcaritas.com",
    timeline: "75–120 days",
    prerequisites: [
      "Ohio Medicaid PNM enrollment complete",
      "CAQH ProView profile attested",
      "NPI Type 1 and Type 2 (if billing as group)",
    ],
    steps: [
      "Complete the 'Join Our Network' interest form on AmeriHealth Caritas Ohio website.",
      "Receive contracting packet and rate exhibit via email.",
      "Sign and return Provider Agreement, W-9, and Ownership Disclosure.",
      "Credentialing Committee reviews using CAQH-sourced data.",
      "Site visit may be required for residential or HCBS providers.",
      "Receive welcome packet with effective date and AmeriHealth Provider ID.",
    ],
    tips: ["Newest of the Ohio MCOs — expect slightly longer turnaround as they scale operations."],
  },
];

export function MCOEnrollmentSteps() {
  const [openItem, setOpenItem] = useState<string | undefined>(undefined);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#enrollment-steps") {
      setOpenItem(ENROLLMENT_PLANS[0].id);
      setTimeout(() => {
        document.getElementById("enrollment-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (!openItem) {
      stopSpeaking();
      setSpeakingId(null);
    }
  }, [openItem]);

  const handleSpeak = (plan: MCOEnrollmentPlan) => {
    if (speakingId === plan.id && isSpeaking()) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    stopSpeaking();
    const script = [
      `Enrollment walkthrough for ${plan.name}.`,
      `Estimated timeline: ${plan.timeline}.`,
      `Prerequisites. ${plan.prerequisites.join(". ")}.`,
      `Enrollment steps. ${plan.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(" ")}`,
      plan.tips?.length ? `Pro tip. ${plan.tips.join(" ")}` : "",
    ].filter(Boolean).join(" ");
    speakText(script);
    setSpeakingId(plan.id);
  };

  return (
    <Card id="enrollment-steps">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          How to Enroll in Each MCO Plan
        </CardTitle>
        <CardDescription>
          Step-by-step enrollment walkthroughs for all 6 Ohio Medicaid Managed Care Organizations.
          Open any plan and tap <span className="inline-flex items-center gap-1 font-medium"><Volume2 className="h-3 w-3" />Listen</span> for a narrated walkthrough.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion
          type="single"
          collapsible
          value={openItem}
          onValueChange={setOpenItem}
          className="w-full"
        >
          {ENROLLMENT_PLANS.map((plan) => (
            <AccordionItem key={plan.id} value={plan.id}>
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center justify-between w-full pr-4">
                  <span className="font-semibold text-left">{plan.name}</span>
                  <Badge variant="outline" className="ml-2 shrink-0">
                    <Clock className="h-3 w-3 mr-1" />
                    {plan.timeline}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2">
                <Button
                  size="sm"
                  variant={speakingId === plan.id ? "destructive" : "secondary"}
                  onClick={() => handleSpeak(plan)}
                  className="gap-1.5"
                >
                  {speakingId === plan.id ? (
                    <><Square className="h-3.5 w-3.5" />Stop Walkthrough</>
                  ) : (
                    <><Volume2 className="h-3.5 w-3.5" />Listen to Walkthrough</>
                  )}
                </Button>
                <div>
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    Prerequisites
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {plan.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2">Enrollment Steps</h4>
                  <ol className="space-y-2 text-sm">
                    {plan.steps.map((step, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="text-foreground/90">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {plan.tips && plan.tips.length > 0 && (
                  <div className="rounded-md border border-accent/30 bg-accent/5 p-3">
                    <p className="text-xs font-semibold text-accent-foreground mb-1">💡 Pro Tip</p>
                    {plan.tips.map((tip, i) => (
                      <p key={i} className="text-sm text-foreground/80">{tip}</p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" asChild>
                    <a href={plan.enrollmentUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                      Start Enrollment
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a href={plan.portalUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                      Provider Portal
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a href={`tel:${plan.phone}`}>
                      <Phone className="h-3.5 w-3.5 mr-1.5" />
                      {plan.phone}
                    </a>
                  </Button>
                  {plan.email && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={`mailto:${plan.email}`}>
                        <Mail className="h-3.5 w-3.5 mr-1.5" />
                        Email
                      </a>
                    </Button>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
