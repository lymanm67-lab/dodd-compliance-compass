import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Handshake,
  Phone,
  Building2,
  Heart,
  MessageCircle,
  Target,
  TrendingUp,
  Star,
  ChevronDown,
  CheckCircle2,
  Lightbulb,
  Volume2,
  VolumeX,
  UserPlus,
  RefreshCw,
  AlertTriangle,
  FileText,
  BookOpen,
  Download,
  XCircle,
  CircleDot,
  Mail,
  ClipboardList
} from "lucide-react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { TextToSpeech } from "@/components/TextToSpeech";
import { cn } from "@/lib/utils";

// Helper functions to generate TTS text for each content type
const generateExamplesText = (examples: string[]): string => {
  return "Examples. " + examples.map((ex, i) => `Example ${i + 1}: ${ex}`).join(". ");
};

const generatePitfallsText = (pitfalls: { mistake: string; consequence: string; solution: string }[]): string => {
  return "Common Pitfalls. " + pitfalls.map((p, i) => 
    `Pitfall ${i + 1}: ${p.mistake}. Consequence: ${p.consequence}. Solution: ${p.solution}`
  ).join(". ");
};

const generateScenariosText = (scenarios: { situation: string; response: string; outcome: string }[]): string => {
  return "Scenarios. " + scenarios.map((s, i) => 
    `Scenario ${i + 1}. Situation: ${s.situation}. Best Response: ${s.response}. Expected Outcome: ${s.outcome}`
  ).join(". ");
};

const generateToolsText = (tools: { name: string; description: string; template?: string }[]): string => {
  return "Tools and Templates. " + tools.map((t, i) => 
    `Tool ${i + 1}: ${t.name}. ${t.description}`
  ).join(". ")
};

interface ClientAcquisitionSectionProps {
  mode: "starting" | "sustaining";
}

interface Strategy {
  id: string;
  title: string;
  icon: any;
  color: string;
  bgColor: string;
  description: string;
  tips: string[];
  examples?: string[];
  pitfalls?: { mistake: string; consequence: string; solution: string }[];
  scenarios?: { situation: string; response: string; outcome: string }[];
  tools?: { name: string; description: string; template?: string }[];
}

const STARTING_STRATEGIES: Strategy[] = [
  {
    id: "ssa-relationships",
    title: "Build SSA Relationships",
    icon: Handshake,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    description: "Service & Support Administrators are your primary referral source",
    tips: [
      "Introduce yourself to SSAs at your target County Boards",
      "Attend provider meetings and DD community events",
      "Share your agency's unique capabilities and specializations",
      "Ask what service gaps exist in their county",
      "Follow up professionally after initial introductions"
    ],
    examples: [
      "\"Hi, I'm starting a new agency specializing in individuals with complex behavioral needs. I'd love to learn about your county's current service gaps.\"",
      "\"We noticed your county has limited evening respite options—our agency is available 7 days a week including evenings.\"",
      "\"I previously worked at XYZ Agency for 8 years and am now opening my own to serve Franklin County specifically.\""
    ],
    pitfalls: [
      {
        mistake: "Only contacting SSAs when you need referrals",
        consequence: "SSAs view you as transactional, not a true partner",
        solution: "Check in quarterly even when census is full—offer updates on current individuals you serve"
      },
      {
        mistake: "Not knowing an SSA's caseload specialties",
        consequence: "You waste their time with irrelevant pitches",
        solution: "Research which SSAs handle specific populations (children, adults, complex needs) before reaching out"
      },
      {
        mistake: "Being unprepared when SSAs ask about availability",
        consequence: "You appear disorganized and lose the referral",
        solution: "Maintain a current availability sheet with service types, counties served, and capacity"
      }
    ],
    scenarios: [
      {
        situation: "An SSA emails asking if you can take a referral for an individual with aggressive behaviors, but you've never served this population.",
        response: "Be honest: \"Thank you for thinking of us. While we haven't specialized in this area yet, we're committed to training. Could you tell me more about the specific supports needed? I'd also welcome any training recommendations.\"",
        outcome: "The SSA appreciates your honesty and may refer less complex individuals first, building trust for future referrals."
      },
      {
        situation: "You meet an SSA at a county event, but they seem rushed and distracted.",
        response: "Exchange business cards and say: \"I can see you're busy—may I email you next week to schedule a brief call?\"",
        outcome: "A follow-up email demonstrates professionalism and respect for their time, leading to a productive conversation later."
      }
    ],
    tools: [
      {
        name: "SSA Introduction Letter",
        description: "Professional letter template for introducing your agency to SSAs",
        template: `[Your Agency Letterhead]

[Date]

Dear [SSA Name],

I am writing to introduce [Agency Name], a newly certified DD provider serving [County/Counties]. We specialize in [service types] and are committed to person-centered care.

About Our Agency:
• Services Offered: [List services]
• Hours of Availability: [Days/times]
• Populations Served: [Adults, children, specific needs]
• Unique Capabilities: [Specializations]

I would welcome the opportunity to meet with you to discuss how we might support individuals on your caseload. I am available [days/times] for a brief call or in-person meeting.

Thank you for your dedication to the individuals and families you serve. I look forward to connecting.

Sincerely,
[Your Name]
[Title]
[Phone] | [Email]`
      },
      {
        name: "Agency Capability Sheet",
        description: "One-page summary to share with SSAs",
        template: `[AGENCY NAME] - Provider Capability Summary

SERVICES OFFERED:
☐ Homemaker/Personal Care  ☐ Adult Day Support
☐ Vocational Habilitation   ☐ Non-Medical Transportation
☐ Respite                   ☐ Residential Services
☐ Remote Support            ☐ [Other]

SERVICE AREA: [Counties]

CURRENT AVAILABILITY:
• [X] openings for [service type]
• Accepting referrals: ☐ Yes ☐ Waitlist only

POPULATIONS SERVED:
☐ Adults 18+  ☐ Children  ☐ Dual Diagnosis
☐ Complex Medical  ☐ Behavioral Needs

HOURS OF OPERATION: [Days/Times]

LANGUAGES SPOKEN: [List]

CONTACT: [Name] | [Phone] | [Email]

Last Updated: [Date]`
      }
    ]
  },
  {
    id: "county-boards",
    title: "County Board Partnerships",
    icon: Building2,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    description: "County Boards coordinate services and maintain provider networks",
    tips: [
      "Register on County Board provider directories",
      "Attend County Board open houses and training events",
      "Understand each county's enrollment and referral processes",
      "Build relationships with intake coordinators",
      "Offer to present at family/guardian meetings"
    ],
    examples: [
      "\"I'd like to register as a provider in your county directory. What's the process and what information do you need?\"",
      "\"I noticed you're hosting a family resource fair next month—I'd love to have an information table.\"",
      "\"Our agency just completed specialized autism training. Would you be interested in a brief presentation for families?\""
    ],
    pitfalls: [
      {
        mistake: "Assuming all County Boards operate the same way",
        consequence: "You miss deadlines or submit incorrect paperwork",
        solution: "Contact each County Board individually to understand their specific provider enrollment process"
      },
      {
        mistake: "Not attending County Board events because you're 'too busy'",
        consequence: "You miss networking opportunities and appear disengaged",
        solution: "Block out at least 2 hours monthly for County Board events—it's an investment in referrals"
      },
      {
        mistake: "Only engaging with the DD department",
        consequence: "You miss cross-referral opportunities",
        solution: "Connect with Early Intervention, Transition Services, and Family Support departments too"
      }
    ],
    scenarios: [
      {
        situation: "A County Board invites you to their annual provider fair, but it's on a day you planned PTO.",
        response: "Cancel PTO and attend. Bring professional materials, dress appropriately, and prepare a 30-second elevator pitch.",
        outcome: "You meet 3 SSAs, 2 families seeking services, and a County Board administrator—far more valuable than a day off."
      },
      {
        situation: "You learn a County Board is frustrated with provider reliability in your service area.",
        response: "Request a meeting with the Provider Relations Manager: \"I understand reliability has been a challenge. I'd like to share our quality assurance processes and discuss how we might help fill this gap.\"",
        outcome: "The County Board prioritizes your agency for referrals because you demonstrated awareness of their pain points."
      }
    ],
    tools: [
      {
        name: "County Board Contact Tracker",
        description: "Track your relationships across counties",
        template: `COUNTY BOARD RELATIONSHIP TRACKER

County: _______________
Website: _______________
Provider Enrollment Contact: _______________

KEY CONTACTS:
| Name | Role | Phone | Email | Last Contact |
|------|------|-------|-------|--------------|
|      |      |       |       |              |
|      |      |       |       |              |

ENROLLMENT STATUS:
☐ Application Submitted  Date: ______
☐ Approved as Provider   Date: ______
☐ Listed in Directory    Verified: ______

EVENTS ATTENDED:
| Date | Event | Notes/Follow-ups |
|------|-------|------------------|
|      |       |                  |

REFERRALS RECEIVED: _____ (YTD)
NEXT FOLLOW-UP DATE: _____`
      },
      {
        name: "Provider Fair Checklist",
        description: "Preparation guide for County Board events",
        template: `PROVIDER FAIR PREPARATION CHECKLIST

ONE WEEK BEFORE:
☐ Confirm registration and table assignment
☐ Print materials (100 capability sheets, 50 business cards minimum)
☐ Prepare table display (banner, tablecloth, sign-up sheet)
☐ Prepare giveaways (pens, notepads with agency logo)
☐ Review current availability and services

DAY OF EVENT:
☐ Professional attire
☐ Arrive 30 minutes early for setup
☐ Bring sign-in sheet for contact collection
☐ Bring tablet/phone for showing website

CONVERSATION STARTERS:
• "What services are you currently looking for?"
• "How did you hear about today's event?"
• "Would you like me to follow up with more information?"

FOLLOW-UP (Within 48 hours):
☐ Email all sign-up contacts
☐ Connect with SSAs/staff you met
☐ Send thank-you to event organizers`
      }
    ]
  },
  {
    id: "referral-networks",
    title: "Develop Referral Networks",
    icon: Users,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    description: "Multiple referral sources create steady client flow",
    tips: [
      "Connect with hospital discharge planners",
      "Build relationships with school transition coordinators",
      "Network with other providers (they may have waitlists)",
      "Join local DD advocacy organizations",
      "Connect with family support groups"
    ],
    examples: [
      "\"I'm reaching out to introduce our DD services. We often work with individuals transitioning from hospital settings.\"",
      "\"Our agency specializes in supporting young adults leaving school systems. May I present at your next transition planning meeting?\"",
      "\"I know you're at capacity—if you receive referrals you can't accept, we'd be happy to serve those families.\""
    ],
    pitfalls: [
      {
        mistake: "Only networking with DD-specific organizations",
        consequence: "You miss referrals from healthcare, education, and community sources",
        solution: "Expand your network to hospitals, schools, pediatricians, geriatric care managers, and faith communities"
      },
      {
        mistake: "Not having a system to track referral sources",
        consequence: "You can't identify your best referral partners or nurture relationships",
        solution: "Track every referral source and send quarterly thank-you communications"
      },
      {
        mistake: "Expecting immediate results from networking",
        consequence: "You give up too soon and miss long-term opportunities",
        solution: "Understand that referral relationships take 6-12 months to develop—be patient and consistent"
      }
    ],
    scenarios: [
      {
        situation: "Another provider asks you to take a referral they can't serve, but the individual has needs outside your expertise.",
        response: "\"Thank you for thinking of us. Based on what you've shared, this may not be the best fit for our current capabilities. However, I'd suggest reaching out to [specific provider]. May I help with that connection?\"",
        outcome: "The provider appreciates your honesty and helpfulness—they'll remember you for appropriate future referrals."
      },
      {
        situation: "A school transition coordinator has never heard of your agency.",
        response: "\"I'd love to introduce our services. We specialize in supporting young adults as they transition from school to adult services. Could I bring lunch for your team and share a brief overview?\"",
        outcome: "A 'lunch and learn' gets you face time with the entire transition team, establishing multiple relationship touchpoints."
      }
    ],
    tools: [
      {
        name: "Referral Network Contact Letter",
        description: "Template for reaching out to potential referral partners",
        template: `[Your Agency Letterhead]

[Date]

Dear [Contact Name],

I am reaching out to introduce [Agency Name] and explore potential collaboration opportunities. As a [your role] at [their organization], you likely encounter individuals and families who may benefit from DD services.

WHO WE SERVE:
[Brief description of population served]

OUR SERVICES:
[List key services relevant to this contact]

WHY PARTNER WITH US:
• [Unique value proposition 1]
• [Unique value proposition 2]
• [Quality indicator or certification]

I would welcome the opportunity to meet and discuss how we might support individuals you serve. I'm available for a brief call or coffee meeting at your convenience.

Thank you for your work supporting [their population]. I look forward to connecting.

Best regards,
[Your Name]
[Title] | [Agency Name]
[Phone] | [Email]`
      },
      {
        name: "Referral Source Tracking Sheet",
        description: "Monitor and nurture referral relationships",
        template: `REFERRAL SOURCE TRACKING

REFERRAL SOURCE INFORMATION:
Organization: _______________
Contact Name: _______________
Role: _______________
Phone: _______________ Email: _______________

RELATIONSHIP HISTORY:
| Date | Interaction Type | Notes |
|------|------------------|-------|
|      |                  |       |
|      |                  |       |

REFERRALS RECEIVED:
| Date | Individual Initials | Service Type | Status |
|------|---------------------|--------------|--------|
|      |                     |              |        |
|      |                     |              |        |

TOTAL REFERRALS YTD: _____
CONVERSION RATE: _____%

THANK-YOU SENT: ☐ Yes  Date: _____
NEXT FOLLOW-UP: _____

NOTES:
_____________________________________`
      }
    ]
  },
  {
    id: "first-impressions",
    title: "First Impressions Matter",
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    description: "Your reputation starts with your first interaction",
    tips: [
      "Respond to inquiries within 24 hours",
      "Be prepared with clear service descriptions and rates",
      "Have professional intake materials ready",
      "Conduct thorough initial assessments",
      "Set realistic expectations from day one"
    ],
    examples: [
      "\"Thank you for calling [Agency Name]. My name is [Name], and I'd be happy to tell you about our services. May I ask what type of support you're looking for?\"",
      "\"Before we proceed, I want to make sure we're a good fit. Let me share what we can and cannot provide, so there are no surprises.\"",
      "\"I'll follow up with everything we discussed via email today, and I'll call you within 48 hours to answer any questions.\""
    ],
    pitfalls: [
      {
        mistake: "Taking days to return inquiry calls/emails",
        consequence: "Families choose another provider who responded faster",
        solution: "Set a policy: All inquiries returned within 24 hours (same business day preferred)"
      },
      {
        mistake: "Over-promising to win the client",
        consequence: "You can't deliver, damaging trust and reputation",
        solution: "Be honest about capabilities and limitations from the first conversation"
      },
      {
        mistake: "Not having intake materials ready",
        consequence: "You appear unprofessional and disorganized",
        solution: "Prepare a welcome packet with agency info, service descriptions, rights, and contact information"
      },
      {
        mistake: "Skipping the assessment process to start services quickly",
        consequence: "Mismatched services, safety issues, or early termination",
        solution: "Conduct thorough assessments even under pressure—it protects everyone"
      }
    ],
    scenarios: [
      {
        situation: "A family calls urgently needing services to start 'immediately' for their loved one being discharged from the hospital tomorrow.",
        response: "\"I understand the urgency, and I want to help. However, to ensure safe and appropriate services, we need to complete our intake process. Let me see what we can expedite while still meeting compliance requirements.\"",
        outcome: "You demonstrate professionalism while showing flexibility. The family appreciates your commitment to doing things right."
      },
      {
        situation: "During an intake call, a family asks about services you don't currently provide.",
        response: "\"We don't currently offer [service], but I can recommend [other provider] who specializes in that area. We'd be happy to coordinate if they serve other needs.\"",
        outcome: "Your honesty builds trust. The family may still choose you for services you do provide, or refer others later."
      }
    ],
    tools: [
      {
        name: "Initial Inquiry Response Script",
        description: "Professional script for handling first calls",
        template: `INITIAL INQUIRY RESPONSE SCRIPT

GREETING:
"Thank you for calling [Agency Name]. This is [Your Name]. How may I help you today?"

GATHER INFORMATION:
"May I ask a few questions to better understand your needs?"
• What type of services are you looking for?
• Who would be receiving services? (relationship to caller)
• What county does the individual reside in?
• Is the individual currently enrolled with a County Board?
• When are you hoping to start services?

PROVIDE INFORMATION:
"Based on what you've shared, let me tell you about our services..."
• [Describe relevant services]
• [Mention availability]
• [Explain next steps]

CLOSE THE CALL:
"Here's what happens next: I'll email you our intake packet today. Once we receive it back, we'll schedule an assessment visit. Do you have any questions for me?"

"Thank you for considering [Agency Name]. I'll follow up within [timeframe]."

AFTER THE CALL:
☐ Log inquiry in tracking system
☐ Send intake packet within 24 hours
☐ Schedule follow-up reminder`
      },
      {
        name: "New Client Welcome Letter",
        description: "Template for welcoming new clients to your agency",
        template: `[Your Agency Letterhead]

[Date]

Dear [Family/Guardian Name],

Welcome to [Agency Name]! We are honored that you have chosen us to support [Individual Name] and your family. Our team is committed to providing person-centered, high-quality services.

WHAT'S INCLUDED:
• Agency Information Packet
• Rights and Responsibilities
• Contact Information Sheet
• Service Agreement (for your signature)
• Emergency Contact Form

YOUR PRIMARY CONTACTS:
Program Manager: [Name] - [Phone] - [Email]
On-Call Number: [Phone]

NEXT STEPS:
1. Review enclosed materials
2. Complete and return the enclosed forms
3. Your scheduled intake assessment: [Date/Time]
4. Anticipated service start date: [Date]

We encourage open communication. Please don't hesitate to reach out with questions, concerns, or feedback at any time.

Thank you for trusting [Agency Name]. We look forward to our partnership.

Warm regards,
[Your Name]
[Title]
[Phone] | [Email]`
      },
      {
        name: "Intake Checklist",
        description: "Ensure thorough onboarding process",
        template: `NEW CLIENT INTAKE CHECKLIST

INDIVIDUAL: _______________ DATE: _______________

PRE-INTAKE (Before first meeting):
☐ Inquiry logged in system
☐ Initial phone screening completed
☐ Intake packet sent
☐ Intake appointment scheduled
☐ County Board contacted (if applicable)
☐ SSA notified of pending intake

DOCUMENTATION RECEIVED:
☐ Completed intake application
☐ ISP or service plan (if available)
☐ Medical information/diagnoses
☐ Emergency contacts
☐ Photo ID
☐ Insurance/Medicaid information
☐ Consent forms signed
☐ Rights acknowledgment signed

INTAKE ASSESSMENT:
☐ Home visit completed  Date: _____
☐ Individual interview completed
☐ Family/guardian interview completed
☐ Safety assessment completed
☐ Needs assessment completed

SERVICE PLANNING:
☐ Services matched to needs
☐ Staff assigned
☐ Schedule established
☐ Service agreement signed
☐ Start date confirmed

POST-INTAKE:
☐ Welcome letter sent
☐ SSA notified of start date
☐ 30-day follow-up scheduled
☐ File created and organized

COMPLETED BY: _______________  DATE: _____`
      }
    ]
  }
];

const SUSTAINING_STRATEGIES: Strategy[] = [
  {
    id: "client-satisfaction",
    title: "Client & Family Satisfaction",
    icon: Heart,
    color: "text-rose-500",
    bgColor: "bg-rose-500/10",
    description: "Happy clients are your best marketing",
    tips: [
      "Conduct regular satisfaction surveys (quarterly minimum)",
      "Address concerns promptly and document resolutions",
      "Celebrate individual achievements and milestones",
      "Maintain open communication with families/guardians",
      "Ask satisfied families for referrals"
    ]
  },
  {
    id: "retention-tactics",
    title: "Retention Best Practices",
    icon: RefreshCw,
    color: "text-teal-500",
    bgColor: "bg-teal-500/10",
    description: "Keeping clients costs less than finding new ones",
    tips: [
      "Ensure ISP goals align with individual preferences",
      "Provide consistent, reliable staff assignments when possible",
      "Proactively address service quality issues",
      "Maintain excellent documentation and communication",
      "Adapt services as individual needs change"
    ]
  },
  {
    id: "referral-cultivation",
    title: "Referral Cultivation",
    icon: TrendingUp,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    description: "Systematic approach to growing referrals",
    tips: [
      "Maintain relationships with SSAs even after initial referral",
      "Send thank-you notes to referral sources",
      "Share success stories (with appropriate consent)",
      "Offer to mentor new providers (builds reputation)",
      "Participate in provider quality initiatives"
    ]
  },
  {
    id: "marketing-established",
    title: "Marketing for Established Agencies",
    icon: Target,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    description: "Strategic marketing to maintain visibility",
    tips: [
      "Maintain updated website with services and contact info",
      "Highlight specializations (behavioral, medical, etc.)",
      "Share testimonials (with permission)",
      "Present at conferences and community events",
      "Build a professional social media presence"
    ]
  },
  {
    id: "waitlist-management",
    title: "Waitlist Management",
    icon: UserPlus,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    description: "Turn demand into future growth",
    tips: [
      "Maintain an organized waitlist with contact info",
      "Communicate regularly with waitlisted families",
      "Provide realistic timeline expectations",
      "Prioritize based on urgency and fit",
      "Plan capacity expansion when waitlist grows"
    ]
  }
];

const TTS_SCRIPTS = {
  starting: `Building your client base is essential when starting a DD agency. Clients are the lifeblood of your business. Focus on four key areas: First, build relationships with Service and Support Administrators. They coordinate services and make referrals. Second, establish County Board partnerships by registering on provider directories and attending community events. Third, develop referral networks with hospitals, schools, and other providers. Finally, make great first impressions by responding quickly and setting realistic expectations.`,
  sustaining: `Getting and retaining clients is critical for sustaining your agency. Focus on client satisfaction through regular surveys and prompt issue resolution. Implement retention best practices like consistent staffing and adapting to changing needs. Cultivate referrals by maintaining SSA relationships and sharing success stories. Market your established agency through your website and community presence. Finally, manage your waitlist strategically to plan for growth.`
};

export function ClientAcquisitionSection({ mode }: ClientAcquisitionSectionProps) {
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedTab, setSelectedTab] = useState<Record<string, string>>({});
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(false);

  const strategies = mode === "starting" ? STARTING_STRATEGIES : SUSTAINING_STRATEGIES;
  const title = mode === "starting" ? "Building Your Client Base" : "Getting & Retaining Clients";
  const description = mode === "starting" 
    ? "Clients are the lifeblood of your agency—build your referral network from day one"
    : "Strategies to grow your client base and maintain strong relationships";

  const toggleCard = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSectionCollapse = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
    if (!isSectionCollapsed) {
      setExpandedCards(new Set()); // Collapse all cards when collapsing section
    }
  };

  const handleTTS = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPTS[mode]);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 30000);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleTabChange = (cardId: string, tab: string) => {
    setSelectedTab(prev => ({ ...prev, [cardId]: tab }));
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <button 
            onClick={toggleSectionCollapse}
            className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity"
          >
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-1 sm:gap-2 text-base sm:text-lg md:text-xl flex-wrap">
                <span className="whitespace-nowrap">{title}</span>
                <Badge variant="secondary" className="text-[10px] sm:text-xs hidden sm:inline-flex">Essential</Badge>
                <ChevronDown className={cn(
                  "h-6 w-6 sm:h-5 sm:w-5 text-muted-foreground transition-transform shrink-0",
                  !isSectionCollapsed && "rotate-180"
                )} />
              </CardTitle>
              {!isSectionCollapsed && (
                <CardDescription className="mt-1">{description}</CardDescription>
              )}
            </div>
          </button>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleTTS}
              className="shrink-0"
            >
              {isSpeaking ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        {/* Consultation Link - Always visible */}
        {isSectionCollapsed && (
          <div className="mt-3 flex items-center justify-end">
            <a 
              href="/consultation" 
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <Phone className="h-3 w-3" />
              Need help? Schedule a consultation
            </a>
          </div>
        )}
      </CardHeader>
      
      <AnimatePresence>
        {!isSectionCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <CardContent className="space-y-4 pt-0">
              {/* Key Message */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm text-amber-700 dark:text-amber-400">
                    Remember: Clients are the Lifeblood of Your Agency
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {mode === "starting" 
                      ? "Start building relationships before you're certified—SSAs need to know you exist before they can refer."
                      : "A strong retention rate (90%+) is more valuable than constantly chasing new referrals."}
                  </p>
                </div>
              </div>

              {/* Strategy Cards */}
              <div className="grid gap-3">
                {strategies.map((strategy) => {
                  const Icon = strategy.icon;
                  const isExpanded = expandedCards.has(strategy.id);
                  const currentTab = selectedTab[strategy.id] || "tips";
                  const hasExtendedContent = strategy.examples || strategy.pitfalls || strategy.scenarios || strategy.tools;
            
                  return (
                    <Collapsible
                      key={strategy.id}
                      open={isExpanded}
                      onOpenChange={() => toggleCard(strategy.id)}
                    >
                      <CollapsibleTrigger asChild>
                        <button className={cn(
                          "w-full text-left p-4 rounded-lg border transition-all",
                          isExpanded 
                            ? "border-primary/40 bg-primary/5" 
                            : "border-border hover:border-primary/30 hover:bg-muted/50"
                        )}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={cn("p-2 rounded-lg", strategy.bgColor)}>
                                <Icon className={cn("h-4 w-4", strategy.color)} />
                              </div>
                              <div>
                                <h4 className="font-medium">{strategy.title}</h4>
                                <p className="text-sm text-muted-foreground">{strategy.description}</p>
                              </div>
                            </div>
                            <ChevronDown className={cn(
                              "h-4 w-4 text-muted-foreground transition-transform",
                              isExpanded && "rotate-180"
                            )} />
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-4 pb-4"
                            >
                              {hasExtendedContent ? (
                                <Tabs value={currentTab} onValueChange={(val) => handleTabChange(strategy.id, val)} className="mt-4">
                                  <TabsList className="grid grid-cols-5 w-full">
                                    <TabsTrigger value="tips" className="text-xs">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                      Tips
                                    </TabsTrigger>
                                    <TabsTrigger value="examples" className="text-xs">
                                      <MessageCircle className="h-3 w-3 mr-1" />
                                      Examples
                                    </TabsTrigger>
                                    <TabsTrigger value="pitfalls" className="text-xs">
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                      Pitfalls
                                    </TabsTrigger>
                                    <TabsTrigger value="scenarios" className="text-xs">
                                      <BookOpen className="h-3 w-3 mr-1" />
                                      Scenarios
                                    </TabsTrigger>
                                    <TabsTrigger value="tools" className="text-xs">
                                      <FileText className="h-3 w-3 mr-1" />
                                      Tools
                                    </TabsTrigger>
                                  </TabsList>

                                  <TabsContent value="tips" className="mt-4 space-y-2">
                                    {strategy.tips.map((tip, idx) => (
                                      <div key={idx} className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                        <span className="text-sm">{tip}</span>
                                      </div>
                                    ))}
                                  </TabsContent>

                                  <TabsContent value="examples" className="mt-4 space-y-3">
                                    {strategy.examples && strategy.examples.length > 0 && (
                                      <div className="flex justify-end mb-2">
                                        <TextToSpeech 
                                          text={generateExamplesText(strategy.examples)} 
                                          variant="button" 
                                          label="Listen" 
                                          className="scale-90"
                                        />
                                      </div>
                                    )}
                                    {strategy.examples?.map((example, idx) => (
                                      <div key={idx} className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                        <div className="flex items-start gap-2">
                                          <MessageCircle className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                                          <p className="text-sm italic">{example}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </TabsContent>

                                  <TabsContent value="pitfalls" className="mt-4 space-y-4">
                                    {strategy.pitfalls && strategy.pitfalls.length > 0 && (
                                      <div className="flex justify-end mb-2">
                                        <TextToSpeech 
                                          text={generatePitfallsText(strategy.pitfalls)} 
                                          variant="button" 
                                          label="Listen" 
                                          className="scale-90"
                                        />
                                      </div>
                                    )}
                                    {strategy.pitfalls?.map((pitfall, idx) => (
                                      <div key={idx} className="p-4 rounded-lg border border-red-500/20 bg-red-500/5">
                                        <div className="flex items-start gap-2 mb-2">
                                          <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                                          <span className="text-sm font-medium text-red-700 dark:text-red-400">
                                            {pitfall.mistake}
                                          </span>
                                        </div>
                                        <div className="ml-6 space-y-2">
                                          <div className="flex items-start gap-2">
                                            <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                                            <span className="text-xs text-muted-foreground">
                                              <strong>Consequence:</strong> {pitfall.consequence}
                                            </span>
                                          </div>
                                          <div className="flex items-start gap-2">
                                            <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                                            <span className="text-xs text-muted-foreground">
                                              <strong>Solution:</strong> {pitfall.solution}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </TabsContent>

                                  <TabsContent value="scenarios" className="mt-4 space-y-4">
                                    {strategy.scenarios && strategy.scenarios.length > 0 && (
                                      <div className="flex justify-end mb-2">
                                        <TextToSpeech 
                                          text={generateScenariosText(strategy.scenarios)} 
                                          variant="button" 
                                          label="Listen" 
                                          className="scale-90"
                                        />
                                      </div>
                                    )}
                                    {strategy.scenarios?.map((scenario, idx) => (
                                      <div key={idx} className="p-4 rounded-lg border border-purple-500/20 bg-purple-500/5">
                                        <div className="space-y-3">
                                          <div>
                                            <div className="flex items-center gap-2 mb-1">
                                              <CircleDot className="h-3 w-3 text-purple-500" />
                                              <span className="text-xs font-semibold uppercase text-purple-600 dark:text-purple-400">Situation</span>
                                            </div>
                                            <p className="text-sm ml-5">{scenario.situation}</p>
                                          </div>
                                          <div>
                                            <div className="flex items-center gap-2 mb-1">
                                              <MessageCircle className="h-3 w-3 text-blue-500" />
                                              <span className="text-xs font-semibold uppercase text-blue-600 dark:text-blue-400">Best Response</span>
                                            </div>
                                            <p className="text-sm ml-5 italic">{scenario.response}</p>
                                          </div>
                                          <div>
                                            <div className="flex items-center gap-2 mb-1">
                                              <Star className="h-3 w-3 text-amber-500" />
                                              <span className="text-xs font-semibold uppercase text-amber-600 dark:text-amber-400">Expected Outcome</span>
                                            </div>
                                            <p className="text-sm ml-5">{scenario.outcome}</p>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </TabsContent>

                                  <TabsContent value="tools" className="mt-4 space-y-4">
                                    {strategy.tools && strategy.tools.length > 0 && (
                                      <div className="flex justify-end mb-2">
                                        <TextToSpeech 
                                          text={generateToolsText(strategy.tools)} 
                                          variant="button" 
                                          label="Listen" 
                                          className="scale-90"
                                        />
                                      </div>
                                    )}
                                    {strategy.tools?.map((tool, idx) => (
                                      <div key={idx} className="p-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
                                        <div className="flex items-center justify-between mb-2">
                                          <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-emerald-500" />
                                            <span className="font-medium text-sm">{tool.name}</span>
                                          </div>
                                          {tool.template && (
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => copyToClipboard(tool.template!)}
                                              className="text-xs"
                                            >
                                              <Download className="h-3 w-3 mr-1" />
                                              Copy
                                            </Button>
                                          )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-3">{tool.description}</p>
                                        {tool.template && (
                                          <div className="bg-background/80 rounded-lg p-3 border">
                                            <pre className="text-xs whitespace-pre-wrap font-mono overflow-x-auto">
                                              {tool.template}
                                            </pre>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </TabsContent>
                                </Tabs>
                              ) : (
                                <div className="mt-3 ml-11 space-y-2">
                                  {strategy.tips.map((tip, idx) => (
                                    <div key={idx} className="flex items-start gap-2">
                                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                      <span className="text-sm">{tip}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CollapsibleContent>
                    </Collapsible>
                  );
                })}
              </div>
        
              {/* Consultation Link */}
              <div className="pt-4 border-t border-border/50 flex items-center justify-center">
                <a 
                  href="/consultation" 
                  className="text-sm text-primary hover:underline flex items-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  Need help with implementation? Schedule a consultation
                </a>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
