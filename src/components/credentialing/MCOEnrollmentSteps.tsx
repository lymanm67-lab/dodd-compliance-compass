import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ExternalLink, ClipboardList, Phone, Mail, Clock, FileText, Volume2, Square, SkipBack, SkipForward, Gauge } from "lucide-react";
import { createNaturalUtterance, stopSpeaking } from "@/lib/speechUtils";

interface EnrollmentPath {
  label: string;
  url: string;
  description?: string;
}

interface MCOEnrollmentPlan {
  id: string;
  name: string;
  portalUrl: string;
  enrollmentUrl: string;
  enrollmentPaths?: EnrollmentPath[];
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
    enrollmentPaths: [
      {
        label: "Waiver-Only",
        url: "https://www.buckeyehealthplan.com/providers/become-a-provider/waiver-only-join-our-network-form.html",
        description: "Individual or agency providing only MyCare home & community-based waiver services",
      },
      {
        label: "Individual / Solo",
        url: "https://www.buckeyehealthplan.com/providers/become-a-provider/individual-solo-join-our-network-form.html",
        description: "Medical, behavioral health, or pharmacist billing under own TIN/SSN with Type 1 NPI",
      },
      {
        label: "Facility / Agency",
        url: "https://www.buckeyehealthplan.com/providers/become-a-provider/facility-agency-join-our-network-form.html",
        description: "Hospitals, ancillary facilities, or agencies billing under a Type 2 NPI",
      },
      {
        label: "Group",
        url: "https://www.buckeyehealthplan.com/providers/become-a-provider/group-join-our-network-form.html",
        description: "Multi-provider group practice billing under a group Tax ID",
      },
    ],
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
    enrollmentPaths: [
      {
        label: "Medical / Behavioral",
        url: "https://www.caresource.com/providers/tools-resources/join-our-network/ohio/",
        description: "Physicians, behavioral health, and group practices joining the Ohio Medicaid network",
      },
      {
        label: "Ancillary / Facility",
        url: "https://www.caresource.com/providers/tools-resources/join-our-network/ohio/",
        description: "Hospitals, ancillary providers, and facility-based services",
      },
      {
        label: "Waiver / HCBS",
        url: "https://www.caresource.com/providers/tools-resources/provider-portal/ohio/",
        description: "MyCare Ohio waiver and home & community-based service providers",
      },
    ],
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
    enrollmentPaths: [
      {
        label: "Medicaid / MyCare",
        url: "https://www.molinahealthcare.com/providers/oh/medicaid/forms/contracting.aspx",
        description: "Ohio Medicaid managed care and MyCare Ohio dual-eligible providers",
      },
      {
        label: "HCBS / Waiver",
        url: "https://www.molinahealthcare.com/providers/oh/medicaid/forms/contracting.aspx",
        description: "Home & community-based service and waiver providers (site visit required)",
      },
      {
        label: "Behavioral Health",
        url: "https://www.molinahealthcare.com/providers/oh/medicaid/forms/contracting.aspx",
        description: "Mental health, substance use, and SMI/SED treatment providers",
      },
    ],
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
    enrollmentPaths: [
      {
        label: "Request Participation",
        url: "https://www.uhcprovider.com/en/resource-library/join-our-network/medicaid-cs-join.html",
        description: "Start a new Medicaid network participation request via UHC's Join Our Network tool",
      },
      {
        label: "Create One Healthcare ID",
        url: "https://www.uhcprovider.com/en/new-user.html",
        description: "Required portal account before submitting credentialing or claims",
      },
      {
        label: "Community & State (Medicaid)",
        url: "https://www.uhccommunityplan.com/oh/providers",
        description: "Ohio Community Plan provider resources, rates, and policies",
      },
    ],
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
    enrollmentPaths: [
      {
        label: "Join the Network",
        url: "https://www.aetnabetterhealth.com/ohio/providers/join-network",
        description: "Submit the Network Interest Form for Ohio Medicaid providers",
      },
      {
        label: "Availity Portal Setup",
        url: "https://apps.availity.com/availity/web/public.elegant.registration",
        description: "Create your Availity account for claims, eligibility, and authorizations",
      },
      {
        label: "Behavioral Health",
        url: "https://www.aetnabetterhealth.com/ohio/providers/join-network",
        description: "Mental health and substance use treatment provider enrollment",
      },
    ],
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
    enrollmentPaths: [
      {
        label: "Medical / Behavioral",
        url: "https://www.amerihealthcaritasoh.com/provider/resources/join.aspx",
        description: "Physicians, behavioral health, and group practice enrollment",
      },
      {
        label: "Facility / Hospital",
        url: "https://www.amerihealthcaritasoh.com/provider/resources/join.aspx",
        description: "Hospital, ancillary, and facility-based provider enrollment",
      },
      {
        label: "HCBS / Waiver",
        url: "https://www.amerihealthcaritasoh.com/provider/resources/join.aspx",
        description: "Home & community-based and waiver providers (site visit may apply)",
      },
    ],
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

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

function buildSentences(plan: MCOEnrollmentPlan): string[] {
  const sentences: string[] = [
    `Enrollment walkthrough for ${plan.name}.`,
    `Estimated timeline: ${plan.timeline}.`,
    `Prerequisites:`,
    ...plan.prerequisites.map((p) => p.replace(/\.$/, "") + "."),
    `Enrollment steps:`,
    ...plan.steps.map((s, i) => `Step ${i + 1}. ${s.replace(/\.$/, "")}.`),
  ];
  if (plan.tips?.length) {
    sentences.push("Pro tip.");
    plan.tips.forEach((t) => sentences.push(t.replace(/\.$/, "") + "."));
  }
  return sentences;
}

export function MCOEnrollmentSteps() {
  const [openItem, setOpenItem] = useState<string | undefined>(undefined);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [rate, setRate] = useState(1);
  const sentencesRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const rateRef = useRef(1);
  const cancelledRef = useRef(false);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#enrollment-steps") {
      setOpenItem(ENROLLMENT_PLANS[0].id);
      setTimeout(() => {
        document.getElementById("enrollment-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
    return () => {
      cancelledRef.current = true;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!openItem) {
      cancelledRef.current = true;
      stopSpeaking();
      setSpeakingId(null);
    }
  }, [openItem]);

  const playFrom = (i: number) => {
    if (i < 0 || i >= sentencesRef.current.length) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    cancelledRef.current = false;
    indexRef.current = i;
    setSentenceIndex(i);
    window.speechSynthesis.cancel();
    const utterance = createNaturalUtterance(sentencesRef.current[i]);
    utterance.rate = (utterance.rate || 1) * rateRef.current;
    utterance.onend = () => {
      if (cancelledRef.current) return;
      const next = indexRef.current + 1;
      if (next < sentencesRef.current.length) {
        playFrom(next);
      } else {
        setSpeakingId(null);
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeak = (plan: MCOEnrollmentPlan) => {
    if (speakingId === plan.id) {
      cancelledRef.current = true;
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    cancelledRef.current = true;
    stopSpeaking();
    sentencesRef.current = buildSentences(plan);
    setSpeakingId(plan.id);
    setTimeout(() => playFrom(0), 50);
  };

  const handlePrev = () => {
    if (indexRef.current > 0) playFrom(indexRef.current - 1);
  };

  const handleNext = () => {
    if (indexRef.current < sentencesRef.current.length - 1) playFrom(indexRef.current + 1);
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    rateRef.current = newRate;
    if (speakingId) {
      playFrom(indexRef.current);
    }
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
                <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/30 p-2">
                  <Button
                    size="sm"
                    variant={speakingId === plan.id ? "destructive" : "secondary"}
                    onClick={() => handleSpeak(plan)}
                    className="gap-1.5"
                  >
                    {speakingId === plan.id ? (
                      <><Square className="h-3.5 w-3.5" />Stop</>
                    ) : (
                      <><Volume2 className="h-3.5 w-3.5" />Listen to Walkthrough</>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePrev}
                    disabled={speakingId !== plan.id || sentenceIndex <= 0}
                    className="gap-1"
                    aria-label="Previous sentence"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                    Prev
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNext}
                    disabled={speakingId !== plan.id || sentenceIndex >= sentencesRef.current.length - 1}
                    className="gap-1"
                    aria-label="Next sentence"
                  >
                    Next
                    <SkipForward className="h-3.5 w-3.5" />
                  </Button>
                  <div className="flex items-center gap-1 ml-auto">
                    <Gauge className="h-3.5 w-3.5 text-muted-foreground" />
                    {SPEED_OPTIONS.map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={rate === s ? "default" : "ghost"}
                        onClick={() => handleRateChange(s)}
                        className="h-7 px-2 text-xs"
                        aria-label={`Playback speed ${s}x`}
                      >
                        {s}x
                      </Button>
                    ))}
                  </div>
                  {speakingId === plan.id && sentencesRef.current.length > 0 && (
                    <span className="w-full text-xs text-muted-foreground">
                      Sentence {sentenceIndex + 1} of {sentencesRef.current.length}
                    </span>
                  )}
                </div>
                <div>
                {plan.enrollmentPaths && plan.enrollmentPaths.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1.5">
                      <ExternalLink className="h-4 w-4 text-primary" />
                      Choose Your Enrollment Path
                    </h4>
                    <p className="text-xs text-muted-foreground mb-3">
                      Pick the form that matches your provider type — links open the exact enrollment page on {plan.name}'s site.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {plan.enrollmentPaths.map((path, i) => (
                        <a
                          key={i}
                          href={path.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group rounded-md border bg-background p-3 hover:border-primary hover:bg-primary/5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-sm text-foreground group-hover:text-primary">
                              {path.label}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
                          </div>
                          {path.description && (
                            <p className="text-xs text-muted-foreground leading-snug">{path.description}</p>
                          )}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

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
