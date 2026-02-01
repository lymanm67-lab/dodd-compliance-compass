import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  ChevronDown, 
  Briefcase, 
  GraduationCap, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  HelpCircle,
  Volume2,
  VolumeX,
  MessageCircle,
  BookOpen,
  FileText,
  XCircle,
  CircleDot,
  Phone,
  Download,
  Copy,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { TextToSpeech } from "@/components/TextToSpeech";
import { toast } from "sonner";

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

const generateToolsText = (tools: { name: string; description: string; template: string }[]): string => {
  return "Tools and Templates. " + tools.map((t, i) => 
    `Tool ${i + 1}: ${t.name}. ${t.description}`
  ).join(". ");
};

interface ExitModel {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  description: string;
  whatItLooksLike: string;
  keyElements: string[];
  bestFitFor: string[];
  risks: string;
  audioScript: string;
  color: string;
  examples?: string[];
  pitfalls?: { mistake: string; consequence: string; solution: string }[];
  scenarios?: { situation: string; response: string; outcome: string }[];
  tools?: { name: string; description: string; template: string }[];
}

const EXIT_MODELS: ExitModel[] = [
  {
    id: "legacy",
    title: "The Legacy Exit Model",
    subtitle: "Full Retirement and Divestment",
    icon: <Briefcase className="w-5 h-5" />,
    description: "Use this when teaching owners how to step away completely while protecting licensure, staff stability, and the people served.",
    whatItLooksLike: "The owner is ready to fully step away from day-to-day operations and ownership. This is a true exit. The agency transitions to a new owner or leadership team with no ongoing involvement from the retiring provider.",
    keyElements: [
      "Successor identified and vetted early, ideally 12 to 24 months in advance",
      "Transfer of licensure responsibility approved by DODD",
      "Clear ownership transfer documents and updated governing authority",
      "Staff, ISP teams, and stakeholders notified in a structured way",
      "Financial, compliance, and policy systems stabilized before exit",
    ],
    bestFitFor: [
      "Owners who are confident they are done",
      "Agencies with strong internal leadership or a buyer in place",
      "Providers who want clarity, finality, and peace of mind",
    ],
    risks: "Loss of certification, leadership gaps, staff turnover and service disruption if rushed",
    audioScript: "The Legacy Exit Model is for owners ready to fully step away. This is a complete exit where the agency transitions to new ownership with no ongoing involvement. Key elements include identifying a successor 12 to 24 months in advance, obtaining DODD approval for licensure transfer, preparing ownership documents, notifying staff and stakeholders properly, and stabilizing all systems before exit. This model is best for owners who are confident they are done and want clarity and finality. However, rushing this process risks loss of certification, leadership gaps, and staff turnover.",
    color: "purple",
    examples: [
      "\"After 20 years running my agency, I'm ready to fully retire. I've identified my operations manager as my successor and we'll begin the 18-month transition next quarter.\"",
      "\"I received an offer from a larger provider to acquire my agency. I'll stay on for 90 days to ensure smooth handoff, then I'm done.\"",
      "\"My family has decided to sell the agency to focus on other priorities. We want a clean break with no ongoing obligations.\""
    ],
    pitfalls: [
      {
        mistake: "Starting successor search less than 12 months before planned exit",
        consequence: "Rushed vetting leads to poor successor choice or failed DODD approval",
        solution: "Begin successor identification 18-24 months before planned exit date, even if you're not certain about timing"
      },
      {
        mistake: "Not disclosing the transition to DODD early enough",
        consequence: "Licensure transfer delays or denial, potentially halting services",
        solution: "Contact DODD 12+ months before transition to understand requirements and timeline"
      },
      {
        mistake: "Keeping the transition secret from staff until the last minute",
        consequence: "Key staff leave due to uncertainty, service quality drops",
        solution: "Communicate in phases: leadership first, then supervisors, then all staff with at least 90 days notice"
      },
      {
        mistake: "Not addressing outstanding compliance issues before sale",
        consequence: "Buyer discovers problems during due diligence, deal falls through or price drops",
        solution: "Conduct a pre-sale compliance audit and resolve all issues before listing"
      }
    ],
    scenarios: [
      {
        situation: "You've identified a potential buyer, but they want to close in 6 months instead of your planned 12 months.",
        response: "Explain: \"While I appreciate your interest, a 6-month timeline puts licensure approval at risk and doesn't allow adequate staff preparation. A 10-12 month timeline protects both of our investments.\"",
        outcome: "The buyer agrees to a longer timeline, and the transition succeeds with DODD approval and minimal staff turnover."
      },
      {
        situation: "Your planned successor unexpectedly withdraws 8 months before your exit date.",
        response: "Activate your contingency plan. Contact DODD to discuss the change, reach out to backup candidates you identified, and consider whether you need to delay your exit by 6-12 months.",
        outcome: "By having backup options and flexibility, you find an alternative successor and exit only 4 months later than planned."
      },
      {
        situation: "A staff member learns about the pending sale and starts spreading rumors, causing anxiety.",
        response: "Call an immediate all-staff meeting. Be transparent: \"Yes, we are planning a transition. Here's what that means for you, and here's our commitment to keeping you informed throughout the process.\"",
        outcome: "Staff appreciate the honesty. Most choose to stay through the transition, and service quality remains stable."
      }
    ],
    tools: [
      {
        name: "Exit Timeline Checklist",
        description: "24-month countdown to full exit",
        template: `LEGACY EXIT TIMELINE CHECKLIST

24 MONTHS BEFORE EXIT:
☐ Define personal exit goals and non-negotiables
☐ Begin informal successor identification
☐ Conduct agency valuation assessment
☐ Review all contracts for transfer clauses

18 MONTHS BEFORE EXIT:
☐ Select and vet primary successor candidate
☐ Contact DODD about licensure transfer process
☐ Begin compliance audit and remediation
☐ Update all policies and procedures

12 MONTHS BEFORE EXIT:
☐ Formal successor agreement signed
☐ Submit DODD licensure transfer application
☐ Notify key stakeholders (banks, insurers, major referrers)
☐ Begin successor shadowing/training

6 MONTHS BEFORE EXIT:
☐ Announce to all staff with transition plan
☐ Notify SSAs and County Boards formally
☐ Transfer key relationships to successor
☐ Begin financial separation planning

3 MONTHS BEFORE EXIT:
☐ Final DODD approval confirmed
☐ All contracts transferred or terminated
☐ Staff retention bonuses/agreements finalized
☐ Individual/family notification letters sent

EXIT DATE:
☐ Legal transfer documents signed
☐ Final day ceremonies/communications
☐ Emergency contact info provided (limited period)
☐ Celebrate your accomplishment!`
      },
      {
        name: "Successor Evaluation Matrix",
        description: "Assess potential successors objectively",
        template: `SUCCESSOR EVALUATION MATRIX

CANDIDATE: _______________ DATE: _______________

RATE EACH AREA 1-5 (5 = Excellent)

LEADERSHIP QUALITIES:
☐ DD industry experience          [  ] / 5
☐ Regulatory knowledge            [  ] / 5
☐ Staff management skills         [  ] / 5
☐ Financial acumen               [  ] / 5
☐ Crisis management capability    [  ] / 5

OPERATIONAL READINESS:
☐ Understanding of your agency    [  ] / 5
☐ Relationship with current staff [  ] / 5
☐ DODD approval likelihood        [  ] / 5
☐ Financial resources for purchase [  ] / 5
☐ Commitment to agency mission    [  ] / 5

CULTURAL FIT:
☐ Values alignment               [  ] / 5
☐ Communication style            [  ] / 5
☐ Treatment of individuals served [  ] / 5
☐ Community reputation           [  ] / 5
☐ Long-term vision              [  ] / 5

TOTAL SCORE: _____ / 75

SCORING GUIDE:
65-75: Strong candidate - proceed with confidence
50-64: Good candidate - address gaps before proceeding
35-49: Potential candidate - significant development needed
Below 35: Not recommended - continue search

NOTES:
_____________________________________`
      },
      {
        name: "DODD Notification Letter Template",
        description: "Formal notification to DODD of ownership transfer",
        template: `[Your Agency Letterhead]

[Date]

Ohio Department of Developmental Disabilities
Attn: Provider Certification
30 E. Broad Street, 12th Floor
Columbus, OH 43215

RE: Notice of Intended Ownership Transfer
Agency Name: [Your Agency Name]
Provider ID: [Your Provider ID]

Dear Provider Certification Team:

I am writing to formally notify DODD of our intent to transfer ownership of [Agency Name] as required by Ohio Administrative Code.

CURRENT OWNER INFORMATION:
Owner Name: [Your Name]
Role: [Owner/CEO/Administrator]
Effective Ownership Since: [Date]

PROPOSED NEW OWNER INFORMATION:
Name: [Successor Name]
Background: [Brief professional background]
Proposed Effective Date: [Target Transfer Date]

TRANSITION PLAN OVERVIEW:
• [Key element 1]
• [Key element 2]
• [Training/shadowing period]

We request guidance on:
1. Required documentation for ownership transfer
2. Timeline for approval process
3. Any site visit or interview requirements

All services will continue uninterrupted during this transition. I am available to discuss this matter at your convenience.

Respectfully,
[Your Name]
[Phone] | [Email]

Enclosures: [List any attachments]`
      }
    ]
  },
  {
    id: "guided",
    title: "The Guided Transition Model",
    subtitle: "Advisory Role for 1 to 3 Years",
    icon: <GraduationCap className="w-5 h-5" />,
    description: "Ideal for founders who want to preserve culture, mentor the next leader, and ensure a smooth post-retirement transition without remaining operationally responsible.",
    whatItLooksLike: "The owner retires from daily operations but stays on as an advisor, mentor, or board-level leader for a defined period. The new leader runs the agency, while the former owner provides institutional knowledge and stability.",
    keyElements: [
      "Written advisory agreement with clear scope and timeline",
      "Gradual transfer of authority and decision-making",
      "Coaching support for the incoming leader",
      "Founder steps out of compliance roles but remains a strategic resource",
      "Clear communication to DODD and staff about roles",
    ],
    bestFitFor: [
      "Founders who care deeply about legacy",
      "Agencies transitioning to internal leadership",
      "Providers who want to protect culture and quality",
    ],
    risks: "Confusion over authority, founder unintentionally undermining the new leader, staff unsure who is really in charge",
    audioScript: "The Guided Transition Model allows owners to step back while staying involved as an advisor for 1 to 3 years. The new leader runs day-to-day operations while the former owner provides mentoring and institutional knowledge. Key elements include a written advisory agreement, gradual authority transfer, coaching for the new leader, and clear communication to DODD and staff about who is responsible for what. This works best for founders who care about legacy and want to protect culture. The main risk is confusion over authority if roles are not clearly defined.",
    color: "blue",
    examples: [
      "\"I'm stepping back from daily operations, but I'll serve as Board Chair for the next 2 years to mentor my successor and maintain community relationships.\"",
      "\"My Program Director is ready to lead. I'll transition to a consulting role - available 10 hours/week for questions but not making decisions.\"",
      "\"I'm promoting from within and will stay on as 'Founder Emeritus' to help with major donor relationships and strategic planning.\""
    ],
    pitfalls: [
      {
        mistake: "Not defining clear boundaries in the advisory agreement",
        consequence: "Founder continues making operational decisions, undermining the new leader",
        solution: "Create a detailed scope document specifying exactly what decisions the founder can and cannot make"
      },
      {
        mistake: "Staff continuing to go to the founder for approvals",
        consequence: "New leader lacks authority, founder gets pulled back into operations",
        solution: "Announce publicly that all operational decisions go to the new leader, and redirect staff consistently"
      },
      {
        mistake: "No defined end date for the advisory period",
        consequence: "Transition never truly completes, creating permanent ambiguity",
        solution: "Set a firm end date (max 3 years) with specific milestones for reducing involvement"
      },
      {
        mistake: "Founder attends every meeting 'just to observe'",
        consequence: "New leader can't establish their own style, staff look to founder for cues",
        solution: "Limit founder meeting attendance to quarterly reviews and pre-scheduled strategic sessions"
      }
    ],
    scenarios: [
      {
        situation: "Three months after stepping back, staff are still emailing you directly with problems instead of going to the new Director.",
        response: "Reply: \"Thank you for thinking of me, but [New Director] is the right person to help with this. I'm copying them now, and please direct future questions to them directly.\" Then forward to the new Director with encouragement.",
        outcome: "After consistently redirecting, staff learn to go to the new leader. You protect both boundaries and your successor's authority."
      },
      {
        situation: "Your successor makes a decision you strongly disagree with, but it's within their authority.",
        response: "Schedule a private conversation: \"I noticed you decided X. I'm curious about your thinking. In my experience, Y has worked well, but I want to understand your approach.\" Listen first, share perspective second, accept their decision.",
        outcome: "Your successor feels respected and may incorporate your insight. Even if they don't, you've preserved the relationship and their authority."
      },
      {
        situation: "A long-time referral source calls you directly about a problem with the agency's services.",
        response: "\"I appreciate you calling me, but I'm no longer involved in operations. Let me connect you with [New Director], who can address this immediately. They're excellent, and I'm confident they'll take care of you.\"",
        outcome: "You reinforce the new leader's authority while demonstrating confidence in them to the external stakeholder."
      }
    ],
    tools: [
      {
        name: "Advisory Agreement Template",
        description: "Define scope and boundaries for advisory period",
        template: `FOUNDER ADVISORY AGREEMENT

PARTIES:
Founder: _______________
New Leader: _______________
Effective Date: _______________

ADVISORY PERIOD: _____ months/years
End Date: _______________

FOUNDER'S ADVISORY SCOPE (What I WILL do):
☐ Attend quarterly strategic planning sessions
☐ Provide mentoring (max ___ hours/month)
☐ Introduce new leader to key stakeholders
☐ Advise on matters specifically requested
☐ Serve on Board in non-operational capacity
☐ _______________

BOUNDARIES (What I will NOT do):
☐ Make operational decisions
☐ Direct staff activities
☐ Attend routine meetings
☐ Override new leader's decisions
☐ Respond to staff requests without redirecting
☐ _______________

COMMUNICATION PROTOCOL:
• All operational questions → New Leader
• Advisory requests → Scheduled meetings only
• Emergency contact → [Define what qualifies]

COMPENSATION (if applicable):
_______________

TRANSITION MILESTONES:
Month 6: Reduce involvement to [X] hours/month
Month 12: Move to quarterly check-ins only
Month 18+: On-call availability only

SIGNATURES:
Founder: _______________ Date: _______________
New Leader: _______________ Date: _______________`
      },
      {
        name: "Authority Transfer Checklist",
        description: "Systematically transfer decision-making authority",
        template: `AUTHORITY TRANSFER CHECKLIST

NEW LEADER: _______________ DATE: _______________

PHASE 1 - IMMEDIATE TRANSFER (Week 1-4):
☐ All staff personnel decisions
☐ Daily schedule approvals
☐ Routine vendor communications
☐ Standard incident responses
☐ _______________ (area specific to your agency)

PHASE 2 - SUPPORTED TRANSFER (Month 2-3):
☐ Budget decisions under $[amount]
☐ New client intake approvals
☐ Staff hiring (final approval)
☐ Policy interpretation questions
☐ SSA/County Board communications

PHASE 3 - FULL TRANSFER (Month 4-6):
☐ All budget decisions
☐ Strategic partnerships
☐ Major vendor negotiations
☐ Crisis management (with founder on-call)
☐ Board/ownership communications

PHASE 4 - INDEPENDENCE (Month 7+):
☐ Full operational authority
☐ Strategic direction
☐ External representation
☐ Emergency decisions
☐ Founder available only for scheduled advisory

CONFIRMATION:
Both parties agree to this transfer schedule.

Founder: _______________ Date: _______________
New Leader: _______________ Date: _______________`
      },
      {
        name: "Stakeholder Announcement Letter",
        description: "Communicate leadership transition to external partners",
        template: `[Your Agency Letterhead]

[Date]

Dear [Stakeholder Name/SSA/County Board Contact],

I am writing to share an exciting transition at [Agency Name].

After [X] years leading this agency, I am stepping into an advisory role while [New Leader Name] assumes leadership of daily operations. This planned transition reflects our commitment to [Agency Name]'s long-term success.

ABOUT [NEW LEADER NAME]:
• Background: [Brief bio]
• Experience: [Relevant qualifications]
• Vision: [One sentence about their approach]

WHAT THIS MEANS FOR YOU:
• [New Leader] is your primary contact for [list areas]
• Service quality and availability remain unchanged
• I remain available for [specific limited capacity]

CONTACT INFORMATION:
[New Leader Name]
[Title]
[Email] | [Phone]

I am deeply grateful for your partnership over the years. [New Leader] shares my commitment to the individuals and families we serve, and I am confident in their leadership.

Thank you for your continued trust in [Agency Name].

Warm regards,

[Your Name]
Founder/[Title]`
      }
    ]
  },
  {
    id: "continuity",
    title: "The Continuity Safeguard Model",
    subtitle: "Strategic Pause and Preparedness Plan",
    icon: <Shield className="w-5 h-5" />,
    description: "Designed for owners who are unsure about timing but committed to compliance, risk reduction, and uninterrupted service delivery.",
    whatItLooksLike: "The owner is unsure about retirement timing or the right successor. Instead of delaying planning, they implement a contingency-based succession plan that protects the agency now and buys time to decide later.",
    keyElements: [
      "Interim leadership plan if the owner becomes unavailable",
      "Documented decision authority and emergency delegation",
      "Identified internal leaders with development plans",
      "Updated policies, compliance calendars, and monitoring systems",
      "Annual succession review tied to agency risk management",
    ],
    bestFitFor: [
      "Owners who are tired but not finished",
      "Agencies dependent on one key person",
      "Providers who want flexibility without exposure",
    ],
    risks: "DODD does not wait for certainty—they expect readiness. Without this planning, agencies are exposed if the owner becomes incapacitated.",
    audioScript: "The Continuity Safeguard Model is for owners unsure about timing who want to be prepared without making final decisions. Instead of delaying planning, you implement a contingency-based succession plan that protects the agency now. Key elements include an interim leadership plan, documented emergency delegation, identified internal leaders with development plans, and annual succession reviews. This works best for owners who are tired but not finished, or agencies dependent on one key person. Remember, DODD does not wait for certainty. They expect readiness. This model reduces risk even if your final decision is still evolving.",
    color: "amber",
    examples: [
      "\"I'm not ready to retire, but I realized if something happened to me tomorrow, no one knows where anything is. I'm documenting everything and cross-training my team.\"",
      "\"I want to work another 5-10 years, but I'm the only one who can sign checks, approve payroll, and talk to DODD. That's a risk I need to address.\"",
      "\"My health scare made me realize I have no backup plan. I'm not leaving, but I'm putting safeguards in place.\""
    ],
    pitfalls: [
      {
        mistake: "Documenting the emergency plan but never testing it",
        consequence: "When emergency actually happens, no one knows where documents are or how to execute the plan",
        solution: "Conduct an annual 'owner unavailable' drill where your backup runs things for a day or week"
      },
      {
        mistake: "Identifying potential successors but not developing them",
        consequence: "Backup leaders lack the skills or knowledge to actually lead when needed",
        solution: "Create formal development plans with stretch assignments, training, and gradual authority increases"
      },
      {
        mistake: "Keeping the contingency plan confidential from the team",
        consequence: "Staff panic if something happens because they don't know a plan exists",
        solution: "Share the existence of the plan with key staff; they don't need all details but should know there's a plan"
      },
      {
        mistake: "Never updating the emergency contacts and authority documents",
        consequence: "Plan references people who've left or outdated bank/legal information",
        solution: "Add succession plan review to your annual compliance calendar"
      }
    ],
    scenarios: [
      {
        situation: "You're hospitalized unexpectedly for 2 weeks. No one has access to payroll or vendor payment systems.",
        response: "This is why the Continuity Safeguard exists. Your documented emergency protocol specifies that [Backup Person] has sealed envelope with credentials, your accountant has dual-signature authority, and staff know to contact [Emergency Contact] first.",
        outcome: "Payroll runs on time, vendors are paid, and services continue. When you recover, you find the agency operated smoothly in your absence."
      },
      {
        situation: "Your Operations Director, who you identified as your backup, gives notice. They're leaving in 3 weeks.",
        response: "Activate your development pipeline. Identify who from your bench can be accelerated, document what the departing OD knows that isn't written down, and update your succession plan before they leave.",
        outcome: "You capture critical institutional knowledge before they leave and identify your next backup candidate for accelerated development."
      },
      {
        situation: "During your annual review, you realize your 'emergency' plan is 3 years old and lists two staff members who no longer work there.",
        response: "Schedule immediate update meeting. Review all names, contact information, account access, and authority delegations. Add calendar reminder for quarterly reviews going forward.",
        outcome: "Your plan is current and functional. You commit to quarterly check-ins to prevent this from happening again."
      }
    ],
    tools: [
      {
        name: "Emergency Operations Protocol",
        description: "Ensure agency continuity if owner unavailable",
        template: `EMERGENCY OPERATIONS PROTOCOL
[CONFIDENTIAL - Store in Secure Location]

Agency: _______________
Last Updated: _______________

EMERGENCY CONTACTS (in order):
1. _______________ Phone: _______________
2. _______________ Phone: _______________
3. Attorney: _______________ Phone: _______________
4. Accountant: _______________ Phone: _______________

IF OWNER UNAVAILABLE FOR 24-72 HOURS:
☐ [Name] assumes operational oversight
☐ No major decisions without consulting [Backup]
☐ Notify [Emergency Contact] within 24 hours
☐ Access credentials in sealed envelope at [Location]

IF OWNER UNAVAILABLE FOR 1-4 WEEKS:
☐ [Name] has authority to sign checks up to $[amount]
☐ Payroll continues via [process]
☐ DODD contact: [Name] at [Phone]
☐ Weekly staff updates from [Name]

IF OWNER UNAVAILABLE FOR 4+ WEEKS:
☐ Convene emergency board/advisory meeting
☐ Consider interim leadership appointment
☐ Notify DODD of extended owner absence
☐ Review all contracts and obligations

CRITICAL SYSTEM ACCESS:
| System | Location | Who Has Access |
|--------|----------|----------------|
| Bank accounts | [Bank name] | [Names] |
| Payroll | [System] | [Names] |
| EVV/Billing | [System] | [Names] |
| DODD Portal | [Login info] | [Names] |

THIS PROTOCOL REVIEWED BY:
Owner: _______________ Date: _______________
Backup: _______________ Date: _______________`
      },
      {
        name: "Leadership Development Tracker",
        description: "Build your successor pipeline",
        template: `LEADERSHIP DEVELOPMENT TRACKER

POTENTIAL SUCCESSOR: _______________
CURRENT ROLE: _______________
TARGET ROLE: _______________

COMPETENCY ASSESSMENT:
Rate 1-5 (5 = Ready Now)

Operations & Compliance:
☐ DODD regulations knowledge    [  ] / 5
☐ Documentation standards       [  ] / 5
☐ Incident/MUI management       [  ] / 5
☐ Quality assurance systems     [  ] / 5

Leadership & Management:
☐ Staff supervision experience   [  ] / 5
☐ Conflict resolution skills    [  ] / 5
☐ Decision-making confidence    [  ] / 5
☐ Communication effectiveness   [  ] / 5

Business Operations:
☐ Budget management            [  ] / 5
☐ Billing/revenue cycle        [  ] / 5
☐ External relationships       [  ] / 5
☐ Strategic thinking           [  ] / 5

DEVELOPMENT PLAN:
| Gap Area | Development Activity | Timeline | Status |
|----------|---------------------|----------|--------|
|          |                     |          |        |
|          |                     |          |        |
|          |                     |          |        |

STRETCH ASSIGNMENTS THIS QUARTER:
1. _______________
2. _______________
3. _______________

NEXT REVIEW DATE: _______________`
      },
      {
        name: "Annual Succession Review Checklist",
        description: "Yearly audit of succession readiness",
        template: `ANNUAL SUCCESSION REVIEW CHECKLIST

AGENCY: _______________ 
REVIEW DATE: _______________
REVIEWED BY: _______________

EMERGENCY PREPAREDNESS:
☐ Emergency protocol current and accurate
☐ All backup contacts verified and willing
☐ System access credentials current
☐ "Owner unavailable" drill completed this year
☐ Staff aware emergency plan exists

LEADERSHIP PIPELINE:
☐ At least one internal succession candidate identified
☐ Development plans active and progressing
☐ Stretch assignments being provided
☐ Backup person can handle 2-week absence today

DOCUMENTATION:
☐ All policies current and accessible
☐ Key procedures documented (not just in owner's head)
☐ Compliance calendar maintained
☐ Vendor/contract list current

LEGAL & FINANCIAL:
☐ Succession provisions in operating agreement
☐ Banking authorities current
☐ Insurance policies reviewed
☐ Power of Attorney documents current (if applicable)

DODD READINESS:
☐ Would pass certification review if owner unavailable
☐ Key staff know DODD contact procedures
☐ No outstanding compliance issues

SUMMARY:
Overall readiness score: _____ / 5

PRIORITY IMPROVEMENTS FOR NEXT YEAR:
1. _______________
2. _______________
3. _______________

NEXT REVIEW DATE: _______________`
      }
    ]
  },
];

export function ExitModelsSection() {
  const [expandedModel, setExpandedModel] = useState<string | null>("legacy");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<Record<string, string>>({});
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(false);

  const speakModel = async (model: ExitModel, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.speechSynthesis) {
      return;
    }

    if (isSpeaking && currentAudio === model.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(model.audioScript);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(model.id);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const collapseAll = () => setExpandedModel(null);
  const expandAll = () => setExpandedModel("legacy");
  const toggleSectionCollapse = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
    if (!isSectionCollapsed) {
      setExpandedModel(null);
    }
  };

  const handleTabChange = (modelId: string, tab: string) => {
    setSelectedTab(prev => ({ ...prev, [modelId]: tab }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getColorClasses = (color: string, expanded: boolean) => {
    const colors: Record<string, { bg: string; border: string; text: string; icon: string }> = {
      purple: {
        bg: expanded ? "bg-purple-500/10" : "bg-card",
        border: expanded ? "border-purple-500/30" : "border-border",
        text: "text-purple-600",
        icon: "bg-purple-500/20 text-purple-500",
      },
      blue: {
        bg: expanded ? "bg-blue-500/10" : "bg-card",
        border: expanded ? "border-blue-500/30" : "border-border",
        text: "text-blue-600",
        icon: "bg-blue-500/20 text-blue-500",
      },
      amber: {
        bg: expanded ? "bg-amber-500/10" : "bg-card",
        border: expanded ? "border-amber-500/30" : "border-border",
        text: "text-amber-600",
        icon: "bg-amber-500/20 text-amber-500",
      },
    };
    return colors[color] || colors.purple;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <button 
            onClick={toggleSectionCollapse}
            className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity"
          >
            <div className="p-2 rounded-lg bg-primary/10">
              <Briefcase className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                Exit Models
                <Badge variant="secondary" className="text-xs">3 Strategies</Badge>
                <ChevronDown className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  !isSectionCollapsed && "rotate-180"
                )} />
              </CardTitle>
              {!isSectionCollapsed && (
                <CardDescription className="mt-1">
                  Three strategic approaches to succession planning based on your goals and timeline
                </CardDescription>
              )}
            </div>
          </button>
          {!isSectionCollapsed && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={collapseAll} className="gap-1" disabled={!expandedModel}>
                <ChevronDown className="w-4 h-4 rotate-180" />
                Collapse
              </Button>
              <Button variant="outline" size="sm" onClick={expandAll} className="gap-1">
                <ChevronDown className="w-4 h-4" />
                Expand
              </Button>
            </div>
          )}
        </div>
        {isSectionCollapsed && (
          <div className="mt-3 flex items-center justify-end">
            <Link 
              to="/consultation" 
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <Phone className="h-3 w-3" />
              Need help? Schedule a consultation
            </Link>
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
            <CardContent className="space-y-4">
              {EXIT_MODELS.map((model, index) => {
                const colors = getColorClasses(model.color, expandedModel === model.id);
                const currentTab = selectedTab[model.id] || "overview";
                
                return (
                  <Collapsible
                    key={model.id}
                    open={expandedModel === model.id}
                    onOpenChange={() => setExpandedModel(expandedModel === model.id ? null : model.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <div
                        className={cn(
                          "flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all hover:bg-muted/50",
                          colors.bg,
                          colors.border
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", colors.icon)}>
                            {model.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">{model.title}</p>
                              <Badge variant="outline" className="text-xs">
                                Scenario {index + 1}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{model.subtitle}</p>
                          </div>
                        </div>
                        <ChevronDown className={cn("w-5 h-5 transition-transform", expandedModel === model.id && "rotate-180")} />
                      </div>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <AnimatePresence>
                        {expandedModel === model.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="px-4 pb-4"
                          >
                            <div className="mt-3 p-4 rounded-lg bg-muted/30 space-y-4">
                              {/* Audio Button */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => speakModel(model, e)}
                                className="gap-2"
                              >
                                {isSpeaking && currentAudio === model.id ? (
                                  <>
                                    <VolumeX className="w-4 h-4" />
                                    Stop Audio
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-4 h-4" />
                                    Listen to Explanation
                                  </>
                                )}
                              </Button>

                              {/* Tabs for content */}
                              <Tabs value={currentTab} onValueChange={(val) => handleTabChange(model.id, val)} className="mt-4">
                                <TabsList className="grid grid-cols-5 w-full">
                                  <TabsTrigger value="overview" className="text-xs">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Overview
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

                                {/* Overview Tab */}
                                <TabsContent value="overview" className="mt-4 space-y-4">
                                  {/* Description */}
                                  <div>
                                    <p className="text-sm text-muted-foreground italic">{model.description}</p>
                                  </div>

                                  {/* What It Looks Like */}
                                  <div className="p-3 bg-background rounded-lg border">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">What This Looks Like</p>
                                    <p className="text-sm">{model.whatItLooksLike}</p>
                                  </div>

                                  {/* Key Elements */}
                                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                                    <h5 className="font-medium text-primary flex items-center gap-2 mb-3">
                                      <CheckCircle className="w-4 h-4" />
                                      Key Elements
                                    </h5>
                                    <ul className="space-y-2">
                                      {model.keyElements.map((element, idx) => (
                                        <li key={idx} className="text-sm flex items-start gap-2">
                                          <span className="text-primary mt-1">✓</span>
                                          {element}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Best Fit For */}
                                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                                    <h5 className="font-medium text-blue-600 flex items-center gap-2 mb-3">
                                      <CheckCircle className="w-4 h-4" />
                                      Best Fit For
                                    </h5>
                                    <ul className="space-y-2">
                                      {model.bestFitFor.map((fit, idx) => (
                                        <li key={idx} className="text-sm flex items-start gap-2">
                                          <span className="text-blue-500 mt-1">→</span>
                                          {fit}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Risks */}
                                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                                    <h5 className="font-medium text-amber-600 flex items-center gap-2 mb-2">
                                      <AlertTriangle className="w-4 h-4" />
                                      Risk If Not Planned Properly
                                    </h5>
                                    <p className="text-sm text-amber-800 dark:text-amber-200">{model.risks}</p>
                                  </div>
                                </TabsContent>

                                {/* Examples Tab */}
                                <TabsContent value="examples" className="mt-4 space-y-3">
                                  {model.examples && model.examples.length > 0 && (
                                    <div className="flex justify-end mb-2">
                                      <TextToSpeech 
                                        text={generateExamplesText(model.examples)} 
                                        variant="button" 
                                        label="Listen" 
                                        className="scale-90"
                                      />
                                    </div>
                                  )}
                                  {model.examples?.map((example, idx) => (
                                    <div key={idx} className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                      <div className="flex items-start gap-2">
                                        <MessageCircle className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                                        <p className="text-sm italic">{example}</p>
                                      </div>
                                    </div>
                                  ))}
                                </TabsContent>

                                {/* Pitfalls Tab */}
                                <TabsContent value="pitfalls" className="mt-4 space-y-4">
                                  {model.pitfalls && model.pitfalls.length > 0 && (
                                    <div className="flex justify-end mb-2">
                                      <TextToSpeech 
                                        text={generatePitfallsText(model.pitfalls)} 
                                        variant="button" 
                                        label="Listen" 
                                        className="scale-90"
                                      />
                                    </div>
                                  )}
                                  {model.pitfalls?.map((pitfall, idx) => (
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

                                {/* Scenarios Tab */}
                                <TabsContent value="scenarios" className="mt-4 space-y-4">
                                  {model.scenarios && model.scenarios.length > 0 && (
                                    <div className="flex justify-end mb-2">
                                      <TextToSpeech 
                                        text={generateScenariosText(model.scenarios)} 
                                        variant="button" 
                                        label="Listen" 
                                        className="scale-90"
                                      />
                                    </div>
                                  )}
                                  {model.scenarios?.map((scenario, idx) => (
                                    <div key={idx} className="p-4 rounded-lg border border-purple-500/20 bg-purple-500/5">
                                      <div className="space-y-3">
                                        <div>
                                          <div className="flex items-center gap-2 mb-1">
                                            <CircleDot className="h-3 w-3 text-purple-500" />
                                            <span className="text-xs font-medium text-purple-600 uppercase">Situation</span>
                                          </div>
                                          <p className="text-sm ml-5">{scenario.situation}</p>
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-2 mb-1">
                                            <MessageCircle className="h-3 w-3 text-blue-500" />
                                            <span className="text-xs font-medium text-blue-600 uppercase">Response</span>
                                          </div>
                                          <p className="text-sm ml-5 italic">{scenario.response}</p>
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-2 mb-1">
                                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                            <span className="text-xs font-medium text-emerald-600 uppercase">Outcome</span>
                                          </div>
                                          <p className="text-sm ml-5">{scenario.outcome}</p>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </TabsContent>

                                {/* Tools Tab */}
                                <TabsContent value="tools" className="mt-4 space-y-4">
                                  {model.tools && model.tools.length > 0 && (
                                    <div className="flex justify-end mb-2">
                                      <TextToSpeech 
                                        text={generateToolsText(model.tools)} 
                                        variant="button" 
                                        label="Listen" 
                                        className="scale-90"
                                      />
                                    </div>
                                  )}
                                  {model.tools?.map((tool, idx) => (
                                    <div key={idx} className="p-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
                                      <div className="flex items-start justify-between mb-3">
                                        <div>
                                          <div className="flex items-center gap-2 mb-1">
                                            <FileText className="h-4 w-4 text-emerald-500" />
                                            <span className="font-medium">{tool.name}</span>
                                          </div>
                                          <p className="text-xs text-muted-foreground">{tool.description}</p>
                                        </div>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => copyToClipboard(tool.template)}
                                          className="gap-1 shrink-0"
                                        >
                                          <Copy className="h-3 w-3" />
                                          Copy
                                        </Button>
                                      </div>
                                      <pre className="text-xs bg-background p-3 rounded-lg border overflow-x-auto whitespace-pre-wrap font-mono">
                                        {tool.template}
                                      </pre>
                                    </div>
                                  ))}
                                </TabsContent>
                              </Tabs>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}

              {/* Bottom Line Message */}
              <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 mt-6">
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <HelpCircle className="w-5 h-5 text-primary" />
                  Bottom Line
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Succession is not about leaving. It is about protecting people, services, and licensure. 
                  The worst plan is no plan. The best plan is the one that matches your reality today while preparing you for tomorrow.
                </p>
                <div className="p-3 bg-background rounded-lg border">
                  <p className="text-sm font-medium">Reflective Question:</p>
                  <p className="text-sm text-muted-foreground italic">
                    If something unexpected happened tomorrow, would your agency continue serving people with the same quality, compliance, and leadership?
                  </p>
                </div>
              </div>

              {/* Consultation CTA */}
              <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Need help choosing the right model?</p>
                    <p className="text-xs text-muted-foreground">Schedule a consultation for personalized guidance.</p>
                  </div>
                  <Link to="/consultation">
                    <Button size="sm" className="gap-2">
                      <Phone className="h-4 w-4" />
                      Schedule Consultation
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}