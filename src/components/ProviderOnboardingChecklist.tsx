import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Building,
  Users,
  Shield,
  Home,
  DollarSign,
  GraduationCap,
  Phone,
  ExternalLink,
  ChevronDown,
  Target
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  required: boolean;
  estimatedTime: string;
  resources?: { name: string; url: string }[];
}

interface ChecklistSection {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  items: ChecklistItem[];
}

const ONBOARDING_CHECKLIST: ChecklistSection[] = [
  {
    id: "business-setup",
    title: "Business Formation",
    icon: Building,
    description: "Establish your legal business entity",
    items: [
      {
        id: "business-entity",
        title: "Form Legal Entity (LLC, Corp, or Nonprofit)",
        description: "Register your business with the Ohio Secretary of State",
        required: true,
        estimatedTime: "1-2 weeks",
        resources: [
          { name: "Ohio Secretary of State", url: "https://www.ohiosos.gov/businesses/filing-forms-and-fee-schedule/" }
        ]
      },
      {
        id: "ein",
        title: "Obtain EIN from IRS",
        description: "Apply for your Employer Identification Number",
        required: true,
        estimatedTime: "1 day",
        resources: [
          { name: "IRS EIN Application", url: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online" }
        ]
      },
      {
        id: "npi",
        title: "Apply for NPI Number",
        description: "National Provider Identifier required for billing",
        required: true,
        estimatedTime: "1-2 weeks",
        resources: [
          { name: "NPPES NPI Registry", url: "https://nppes.cms.hhs.gov/" }
        ]
      },
      {
        id: "business-bank",
        title: "Open Business Bank Account",
        description: "Separate business finances from personal",
        required: true,
        estimatedTime: "1 day"
      },
      {
        id: "insurance",
        title: "Obtain Required Insurance",
        description: "General liability, professional liability, workers comp",
        required: true,
        estimatedTime: "1-2 weeks"
      }
    ]
  },
  {
    id: "dodd-certification",
    title: "DODD Certification",
    icon: Shield,
     description: "Get certified as a DD provider with Ohio DODD",
    items: [
      {
        id: "dodd-application",
        title: "Submit DODD Provider Application",
        description: "Complete and submit provider certification application",
        required: true,
        estimatedTime: "2-4 weeks",
        resources: [
          { name: "DODD Provider Resources", url: "https://dodd.ohio.gov/providers-and-providers/certification-and-initial-licensure" }
        ]
      },
      {
        id: "background-checks",
        title: "Complete Background Checks (BCI/FBI)",
        description: "All owners and staff must pass background checks",
        required: true,
        estimatedTime: "2-4 weeks",
        resources: [
          { name: "Ohio BCI", url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck" }
        ]
      },
      {
        id: "admin-training",
        title: "Complete Administrator Training",
        description: "DODD-required training for agency administrators",
        required: true,
        estimatedTime: "2-3 days",
        resources: [
          { name: "DODD Training Calendar", url: "https://dodd.ohio.gov/about-us/resources/training" }
        ]
      },
      {
        id: "policies-procedures",
        title: "Develop Policies and Procedures Manual",
        description: "Document all operational policies per DODD requirements",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "dodd-site-visit",
        title: "Pass DODD Site Visit/Inspection",
        description: "DODD will conduct initial certification visit",
        required: true,
        estimatedTime: "Scheduled by DODD"
      }
    ]
  },
  {
    id: "youth-specific",
    title: "Youth Program Requirements",
    icon: Users,
    description: "Additional requirements for serving transition-age youth",
    items: [
      {
        id: "pcsa-contact",
        title: "Contact County PCSA",
        description: "Reach out to local children services about Bridges/ILOH",
        required: true,
        estimatedTime: "1 week",
        resources: [
          { name: "ODJFS County Directory", url: "https://jfs.ohio.gov/county-agency-directory/" }
        ]
      },
      {
        id: "trauma-training",
        title: "Complete Trauma-Informed Care Training",
        description: "Required for all staff working with foster youth",
        required: true,
        estimatedTime: "8-16 hours"
      },
      {
        id: "youth-curriculum",
        title: "Develop Life Skills Curriculum",
        description: "Create or adopt youth development programming",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "bridges-application",
        title: "Submit Bridges Provider Application",
        description: "Apply through county PCSA to become Bridges provider",
        required: false,
        estimatedTime: "4-8 weeks"
      },
      {
        id: "iloh-certification",
        title: "Obtain ILOH Provider Certification",
        description: "Apply through ODJFS for Independent Living Ohio",
        required: false,
        estimatedTime: "4-8 weeks",
        resources: [
          { name: "ODJFS IL Resources", url: "https://jfs.ohio.gov/ofc/ILOH.stm" }
        ]
      }
    ]
  },
  {
    id: "housing-setup",
    title: "Housing Preparation",
    icon: Home,
    description: "Prepare physical spaces for residents",
    items: [
      {
        id: "secure-property",
        title: "Secure Appropriate Property",
        description: "Lease or purchase suitable residential space",
        required: true,
        estimatedTime: "1-3 months"
      },
      {
        id: "fire-inspection",
        title: "Pass Fire Safety Inspection",
        description: "Schedule and pass local fire department inspection",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "accessibility",
        title: "Ensure Accessibility Compliance",
        description: "Meet ADA requirements for residential settings",
        required: true,
        estimatedTime: "Varies"
      },
      {
        id: "furnishings",
        title: "Purchase Furnishings and Supplies",
        description: "Outfit living spaces with necessary items",
        required: true,
        estimatedTime: "1-2 weeks"
      },
      {
        id: "safety-equipment",
        title: "Install Safety Equipment",
        description: "Smoke detectors, fire extinguishers, first aid kits",
        required: true,
        estimatedTime: "1 week"
      }
    ]
  },
  {
    id: "staffing",
    title: "Staffing & Training",
    icon: GraduationCap,
    description: "Hire and train qualified staff",
    items: [
      {
        id: "hire-staff",
        title: "Recruit and Hire DSPs",
        description: "Find qualified Direct Support Professionals",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "staff-background",
        title: "Complete Staff Background Checks",
        description: "BCI/FBI checks for all employees",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "dsp-training",
        title: "Complete DSP Core Competencies Training",
        description: "DODD-required training for all DSPs",
        required: true,
        estimatedTime: "40 hours",
        resources: [
          { name: "DSP Training Requirements", url: "https://dodd.ohio.gov/providers-and-providers/dsp-training" }
        ]
      },
      {
        id: "first-aid",
        title: "First Aid/CPR Certification",
        description: "All staff must maintain current certifications",
        required: true,
        estimatedTime: "4-8 hours"
      },
      {
        id: "med-admin",
        title: "Medication Administration Certification",
        description: "For staff who will administer medications",
        required: false,
        estimatedTime: "8 hours"
      }
    ]
  },
  {
    id: "billing-setup",
    title: "Billing & Contracts",
    icon: DollarSign,
    description: "Set up payment and billing infrastructure",
    items: [
      {
        id: "medicaid-enrollment",
        title: "Enroll as Medicaid Provider",
        description: "Complete Ohio Medicaid provider enrollment",
        required: true,
        estimatedTime: "4-8 weeks",
        resources: [
          { name: "Ohio Medicaid", url: "https://medicaid.ohio.gov/providers/enroll" }
        ]
      },
      {
        id: "mco-credentialing",
        title: "Complete MCO Credentialing",
        description: "Enroll with Buckeye, Molina, CareSource, etc.",
        required: true,
        estimatedTime: "30-60 days each"
      },
      {
        id: "billing-system",
        title: "Set Up Billing System",
        description: "Implement electronic billing/claims system",
        required: true,
        estimatedTime: "1-2 weeks"
      },
      {
        id: "county-contract",
        title: "Execute County Board Contract",
        description: "Finalize service agreement with local County Board",
        required: true,
        estimatedTime: "2-4 weeks"
      },
      {
        id: "rate-negotiation",
        title: "Negotiate Service Rates",
        description: "Discuss rates with County Board and MCOs",
        required: false,
        estimatedTime: "Ongoing"
      }
    ]
  }
];

export function ProviderOnboardingChecklist() {
  const [completedItems, setCompletedItems] = useLocalStorage<string[]>("provider-onboarding-completed", []);
  const [expandedSections, setExpandedSections] = useState<string[]>(["business-setup"]);

  const toggleItem = (itemId: string) => {
    setCompletedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const totalItems = ONBOARDING_CHECKLIST.reduce((sum, section) => sum + section.items.length, 0);
  const completedCount = completedItems.length;
  const progressPercentage = Math.round((completedCount / totalItems) * 100);

  const getSectionProgress = (section: ChecklistSection) => {
    const sectionCompleted = section.items.filter(item => completedItems.includes(item.id)).length;
    return Math.round((sectionCompleted / section.items.length) * 100);
  };

  const expandAll = () => {
    setExpandedSections(ONBOARDING_CHECKLIST.map(s => s.id));
  };

  const collapseAll = () => {
    setExpandedSections([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Target className="h-5 w-5 text-primary" />
          <Badge variant="secondary">Onboarding Checklist</Badge>
        </div>
        <CardTitle>Provider Onboarding Checklist</CardTitle>
        <CardDescription>
          Track your progress through the certification and setup process
        </CardDescription>
        
        {/* Overall Progress */}
        <div className="mt-4 p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Overall Progress</span>
            <span className="text-sm text-muted-foreground">{completedCount} of {totalItems} completed</span>
          </div>
          <Progress value={progressPercentage} className="h-3" />
          <p className="text-sm text-muted-foreground mt-2">
            {progressPercentage === 100 
              ? "🎉 Congratulations! You've completed all onboarding steps!" 
              : `${progressPercentage}% complete - keep going!`}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-end gap-2 mb-4">
          <Button variant="outline" size="sm" onClick={expandAll}>
            Expand All
          </Button>
          <Button variant="outline" size="sm" onClick={collapseAll}>
            Collapse All
          </Button>
        </div>

        <Accordion 
          type="multiple" 
          value={expandedSections} 
          onValueChange={setExpandedSections}
          className="space-y-4"
        >
          {ONBOARDING_CHECKLIST.map((section) => {
            const sectionProgress = getSectionProgress(section);
            const Icon = section.icon;
            
            return (
              <AccordionItem key={section.id} value={section.id} className="border rounded-xl px-4">
                <AccordionTrigger className="py-4 hover:no-underline">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      sectionProgress === 100 
                        ? "bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))]"
                        : "bg-primary/10 text-primary"
                    }`}>
                      {sectionProgress === 100 ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold">{section.title}</h3>
                      <p className="text-sm text-muted-foreground">{section.description}</p>
                    </div>
                    <div className="text-right mr-4 hidden md:block">
                      <div className="text-sm font-medium">{sectionProgress}%</div>
                      <Progress value={sectionProgress} className="h-1 w-20" />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="space-y-3 pl-14">
                    {section.items.map((item) => {
                      const isCompleted = completedItems.includes(item.id);
                      
                      return (
                        <div 
                          key={item.id} 
                          className={`p-4 rounded-lg border transition-colors ${
                            isCompleted 
                              ? "bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/20" 
                              : "bg-background hover:bg-muted/30"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={isCompleted}
                              onCheckedChange={() => toggleItem(item.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className={`font-medium ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                                  {item.title}
                                </h4>
                                {item.required && (
                                  <Badge variant="secondary" className="text-xs">Required</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                              <div className="flex items-center gap-4 mt-2 flex-wrap">
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {item.estimatedTime}
                                </span>
                                {item.resources?.map((resource, i) => (
                                  <a
                                    key={i}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary flex items-center gap-1 hover:underline"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    {resource.name}
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
    </Card>
  );
}
