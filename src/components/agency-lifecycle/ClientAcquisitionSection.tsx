import { useState, useMemo } from "react";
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
  ClipboardList,
  Printer
} from "lucide-react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { toast } from "sonner";
import { TextToSpeech } from "@/components/TextToSpeech";
import { cn } from "@/lib/utils";
import { useProviderSelection, ProviderTypeId } from "@/contexts/ProviderSelectionContext";
import { PROVIDER_CLIENT_STRATEGIES } from "@/data/providerSpecificClientData";
import { 
  PROVIDER_CLIENT_ACQUISITION_DATA, 
  isOpenHouseApplicable, 
  getOpenHouseAlternativeTitle 
} from "@/data/providerSpecificClientAcquisitionData";

const downloadAsPDF = (title: string, content: string) => {
  const htmlContent = `
    <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
        pre { white-space: pre-wrap; font-family: 'Courier New', monospace; font-size: 12px; }
        h1 { font-size: 18px; margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <pre>${content}</pre>
    </body>
    </html>
  `;
  openPrintableContent(htmlContent, { title });
};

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
[ ] Homemaker/Personal Care  [ ] Adult Day Support
[ ] Vocational Habilitation   [ ] Non-Medical Transportation
[ ] Respite                   [ ] Residential Services
[ ] Remote Support            [ ] [Other]

SERVICE AREA: [Counties]

CURRENT AVAILABILITY:
• [X] openings for [service type]
• Accepting referrals: [ ] Yes [ ] Waitlist only

POPULATIONS SERVED:
[ ] Adults 18+  [ ] Children  [ ] Dual Diagnosis
[ ] Complex Medical  [ ] Behavioral Needs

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
[ ] Application Submitted  Date: ______
[ ] Approved as Provider   Date: ______
[ ] Listed in Directory    Verified: ______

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
[ ] Confirm registration and table assignment
[ ] Print materials (100 capability sheets, 50 business cards minimum)
[ ] Prepare table display (banner, tablecloth, sign-up sheet)
[ ] Prepare giveaways (pens, notepads with agency logo)
[ ] Review current availability and services

DAY OF EVENT:
[ ] Professional attire
[ ] Arrive 30 minutes early for setup
[ ] Bring sign-in sheet for contact collection
[ ] Bring tablet/phone for showing website

CONVERSATION STARTERS:
• "What services are you currently looking for?"
• "How did you hear about today's event?"
• "Would you like me to follow up with more information?"

FOLLOW-UP (Within 48 hours):
[ ] Email all sign-up contacts
[ ] Connect with SSAs/staff you met
[ ] Send thank-you to event organizers`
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

THANK-YOU SENT: [ ] Yes  Date: _____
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
[ ] Log inquiry in tracking system
[ ] Send intake packet within 24 hours
[ ] Schedule follow-up reminder`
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
[ ] Inquiry logged in system
[ ] Initial phone screening completed
[ ] Intake packet sent
[ ] Intake appointment scheduled
[ ] County Board contacted (if applicable)
[ ] SSA notified of pending intake

DOCUMENTATION RECEIVED:
[ ] Completed intake application
[ ] ISP or service plan (if available)
[ ] Medical information/diagnoses
[ ] Emergency contacts
[ ] Photo ID
[ ] Insurance/Medicaid information
[ ] Consent forms signed
[ ] Rights acknowledgment signed

INTAKE ASSESSMENT:
[ ] Home visit completed  Date: _____
[ ] Individual interview completed
[ ] Family/guardian interview completed
[ ] Safety assessment completed
[ ] Needs assessment completed

SERVICE PLANNING:
[ ] Services matched to needs
[ ] Staff assigned
[ ] Schedule established
[ ] Service agreement signed
[ ] Start date confirmed

POST-INTAKE:
[ ] Welcome letter sent
[ ] SSA notified of start date
[ ] 30-day follow-up scheduled
[ ] File created and organized

COMPLETED BY: _______________  DATE: _____`
      }
    ]
  },
  {
    id: "open-house-starting",
    title: "Open House Events",
    icon: Building2,
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
    description: "Showcase your facility and vision before you have clients",
    tips: [
      "Host an open house even before accepting clients",
      "Invite SSAs, County Board staff, and community partners",
      "Give tours and explain your services and philosophy",
      "Let visitors meet the director and key staff",
      "Collect contact information for future follow-up"
    ],
    examples: [
      "\"We hosted our first open house before we had any clients. SSAs from three counties came, and two sent referrals within a month.\"",
      "\"Our pre-launch open house let families see our facility and meet our team. Three families signed up from that event alone.\"",
      "\"We invited the County Board director to cut the ribbon—it was great publicity and established our credibility from day one.\""
    ],
    pitfalls: [
      {
        mistake: "Waiting until you have clients to host an open house",
        consequence: "You miss early visibility opportunities and referral connections",
        solution: "Host a 'Grand Opening' or 'Meet the Director' event as soon as your facility is ready"
      },
      {
        mistake: "Not preparing talking points for visitors",
        consequence: "You can't clearly articulate what makes your agency unique",
        solution: "Prepare a brief presentation covering your mission, services, and what sets you apart"
      },
      {
        mistake: "Failing to follow up with attendees",
        consequence: "Initial interest fades without action",
        solution: "Send thank-you notes within 48 hours and schedule follow-up calls with interested parties"
      }
    ],
    scenarios: [
      {
        situation: "Your facility is ready but you don't have any clients yet. Should you wait?",
        response: "No! Host a 'Grand Opening' event immediately. Invite SSAs, County Board staff, other providers, and community members. This establishes your presence and generates early referrals.",
        outcome: "Early visibility means you're top-of-mind when referral opportunities arise. Many agencies get their first clients from these launch events."
      },
      {
        situation: "An SSA asks if they can bring a family who's looking for services to your open house.",
        response: "Absolutely! Welcome them warmly, give a personal tour, and take time to understand their needs. This is a perfect opportunity to convert interest into a client relationship.",
        outcome: "The family sees your facility, meets your team, and feels comfortable. They choose your agency because of the personal connection made at the event."
      }
    ],
    tools: [
      {
        name: "Grand Opening Event Checklist",
        description: "Planning guide for your pre-launch or grand opening open house",
        template: `GRAND OPENING / PRE-LAUNCH OPEN HOUSE CHECKLIST

EVENT DATE: _______________ TIME: _______________
LOCATION: _______________

8 WEEKS BEFORE:
[ ] Set date (coordinate with County Board calendar)
[ ] Confirm facility is ready for visitors
[ ] Create invitation list:
  [ ] All County Board SSAs in your service area
  [ ] County Board directors and supervisors
  [ ] Other providers for networking
  [ ] Chamber of Commerce
  [ ] Local elected officials
  [ ] Hospital discharge planners
  [ ] School transition coordinators
[ ] Design invitation/flyer

4 WEEKS BEFORE:
[ ] Send formal invitations
[ ] Post on social media
[ ] Contact local newspaper for potential coverage
[ ] Plan refreshments
[ ] Prepare presentation/talking points
[ ] Create sign-in sheet for contact collection
[ ] Order promotional materials (business cards, brochures)

1 WEEK BEFORE:
[ ] Confirm RSVPs
[ ] Brief all staff on their roles
[ ] Prepare facility tour route
[ ] Test any A/V equipment
[ ] Deep clean facility
[ ] Prepare director's welcome remarks

DAY OF EVENT:
[ ] Set up welcome table with sign-in sheet
[ ] Display materials about services
[ ] Position staff as tour guides
[ ] Take photos for marketing
[ ] Collect all contact information

DIRECTOR'S WELCOME REMARKS (5 minutes):
• Thank everyone for coming
• Share your vision and why you started this agency
• Describe your services and what makes you unique
• Invite questions and tours
• Express excitement about serving the community

FOLLOW-UP (within 48 hours):
[ ] Send personalized thank-you emails to all attendees
[ ] Call SSAs who attended to thank them personally
[ ] Follow up with any families who expressed interest
[ ] Post photos on social media`
      },
      {
        name: "Director Introduction Script",
        description: "Talking points for introducing yourself and your agency",
        template: `DIRECTOR INTRODUCTION SCRIPT

Use this when meeting SSAs, families, and community members at your open house.

OPENING:
"Hi, I'm [Your Name], the founder/director of [Agency Name]. Thank you so much for coming today!"

YOUR BACKGROUND (30 seconds):
"I have [X years] of experience in DD services, working at [previous roles]. I started this agency because [your why—e.g., I saw a need for..., I wanted to create..., My passion is...]"

WHAT MAKES US DIFFERENT (30 seconds):
"What sets us apart is [your unique value proposition]:
• [Key differentiator 1—e.g., specialized training]
• [Key differentiator 2—e.g., extended hours]
• [Key differentiator 3—e.g., specific population expertise]"

OUR SERVICES:
"We're certified to provide [list your services]. We serve [counties/areas]."

THE ASK:
For SSAs: "We'd love to be a resource for your caseload. May I follow up with you next week to learn more about the families you serve?"

For families: "We'd be honored to support your family. Can I schedule a time to learn more about [individual's name]'s needs?"

CLOSING:
"Thank you again for being here. Please enjoy refreshments, take a tour, and don't hesitate to ask questions. Here's my card—I'd love to stay in touch."`
      }
    ]
  },
  {
    id: "client-surveys-starting",
    title: "Pre & Post Service Surveys",
    icon: ClipboardList,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    description: "Gather baseline expectations and measure service impact",
    tips: [
      "Conduct pre-service surveys during intake to understand expectations",
      "Use post-service surveys to measure satisfaction and outcomes",
      "Compare pre/post results to demonstrate your value",
      "Share aggregated results with SSAs and County Boards",
      "Use survey data to improve services continuously"
    ],
    examples: [
      "\"Our pre-service survey asks families what success looks like for them—we reference this throughout services to stay aligned.\"",
      "\"We compare pre and post surveys at the annual ISP meeting to show measurable progress.\"",
      "\"Sharing our aggregated satisfaction data with the County Board helped us get on their preferred provider list.\""
    ],
    pitfalls: [
      {
        mistake: "Only surveying at the end of services",
        consequence: "You can't demonstrate improvement without baseline data",
        solution: "Always conduct a pre-service survey during intake to establish expectations"
      },
      {
        mistake: "Asking vague questions that don't measure outcomes",
        consequence: "Survey data isn't actionable or meaningful",
        solution: "Use specific, measurable questions that can be compared over time"
      },
      {
        mistake: "Not closing the loop on survey feedback",
        consequence: "Families feel their input doesn't matter",
        solution: "Share what changes you've made based on survey results"
      }
    ],
    scenarios: [
      {
        situation: "A family completes your pre-service survey and indicates they expect their loved one to gain employment within 6 months.",
        response: "Discuss realistic timelines during the intake meeting. Document the expectation and create measurable milestones. Schedule 90-day check-ins to track progress and adjust goals.",
        outcome: "Expectations are aligned early, preventing disappointment later. Progress is documented and celebrated along the way."
      },
      {
        situation: "Your post-service survey shows declining satisfaction scores for communication.",
        response: "Analyze which specific communication aspects scored low. Implement improvements (e.g., weekly updates, family portal access). Resurvey in 90 days to measure impact.",
        outcome: "Targeted improvements address the specific concern, and follow-up survey shows measurable improvement."
      }
    ],
    tools: [
      {
        name: "Pre-Service Expectations Survey",
        description: "Capture family expectations and goals before services begin",
        template: `PRE-SERVICE EXPECTATIONS SURVEY
[Agency Name]

Individual: _______________ Date: _______________
Completed By: _______________ Relationship: _______________

EXPECTATIONS & GOALS

What are your top 3 goals for services?
1. _______________________________________________
2. _______________________________________________
3. _______________________________________________

What does success look like in 6 months?
_______________________________________________

What does success look like in 1 year?
_______________________________________________

COMMUNICATION PREFERENCES

How often would you like updates? [ ] Daily [ ] Weekly [ ] Monthly [ ] As needed
Preferred contact method: [ ] Phone [ ] Email [ ] Text [ ] In-person

CONCERNS & PRIORITIES

What concerns do you have about starting services?
_______________________________________________

What is most important to you in a service provider?
[ ] Staff consistency [ ] Flexible scheduling [ ] Communication
[ ] Progress on goals [ ] Safety [ ] Other: _______________

BASELINE RATINGS (1=Very Concerned, 5=Very Confident)

___ Confidence that services will meet your expectations
___ Confidence in your family member's current skill level
___ Satisfaction with current quality of life
___ Comfort level with starting new services

Thank you! We will use this information to tailor services to your family's needs.`
      },
      {
        name: "Post-Service Satisfaction Survey",
        description: "Measure outcomes and satisfaction after service period",
        template: `POST-SERVICE SATISFACTION SURVEY
[Agency Name]

Individual: _______________ Date: _______________
Completed By: _______________ Relationship: _______________
Service Period: From _______________ To _______________

GOAL ACHIEVEMENT

Goal 1: _______________________________________________
Progress: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met

Goal 2: _______________________________________________
Progress: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met

Goal 3: _______________________________________________
Progress: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met

SERVICE QUALITY (1=Poor, 5=Excellent)

___ Staff professionalism and respect
___ Consistency of assigned staff
___ Quality of direct support provided
___ Progress toward ISP goals
___ Overall service quality

COMMUNICATION (1=Poor, 5=Excellent)

___ Frequency of updates
___ Response time to concerns
___ Clarity of communication
___ Accessibility of staff/management

OVERALL SATISFACTION

___ How satisfied are you with services overall? (1-5)
___ How likely are you to recommend us? (1-10)

FEEDBACK

What do we do well?
_______________________________________________

What should we improve?
_______________________________________________

Would you like a follow-up call? [ ] Yes [ ] No

Thank you for your feedback!`
      },
      {
        name: "Annual Assessment Survey",
        description: "Comprehensive yearly review comparing to baseline expectations",
        template: `ANNUAL ASSESSMENT SURVEY
[Agency Name]

Individual: _______________ Date: _______________
Completed By: _______________ Relationship: _______________
Review Period: _______________ to _______________

YEAR-OVER-YEAR COMPARISON

Original Goals (from Pre-Service Survey):
1. _______________________________________________
   Status: [ ] Achieved [ ] In Progress [ ] Modified [ ] Discontinued

2. _______________________________________________
   Status: [ ] Achieved [ ] In Progress [ ] Modified [ ] Discontinued

3. _______________________________________________
   Status: [ ] Achieved [ ] In Progress [ ] Modified [ ] Discontinued

PROGRESS RATINGS (Compare to Baseline)
Rate improvement since services began (1=Declined, 3=No Change, 5=Significant Improvement)

___ Independence in daily living skills
___ Community integration and participation
___ Social relationships and connections
___ Communication abilities
___ Overall quality of life
___ Family/caregiver stress levels

ISP GOAL ACHIEVEMENT THIS YEAR

| Goal | Progress % | Notes |
|------|-----------|-------|
|      |           |       |
|      |           |       |
|      |           |       |

SERVICE SATISFACTION TRENDS

___ Staff quality and professionalism (1-5)
___ Communication effectiveness (1-5)
___ Responsiveness to concerns (1-5)
___ Overall value of services (1-5)

LOOKING AHEAD

What goals would you like to focus on next year?
_______________________________________________

Are there any new services or supports you'd like to explore?
_______________________________________________

Any concerns or changes we should know about?
_______________________________________________

OVERALL ANNUAL RATING

___ How would you rate our services this past year? (1-10)
___ Would you continue services with us? [ ] Yes [ ] No [ ] Undecided

COMMENTS:
_______________________________________________

Completed by: _______________ Date: _______________
Reviewed by: _______________ Date: _______________`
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
    ],
    examples: [
      "\"We send birthday cards and achievement certificates to celebrate individual milestones—families share these on social media!\"",
      "\"Our quarterly survey asks: 'On a scale of 1-10, how likely are you to recommend us?' Anything below 8 triggers a personal follow-up call.\"",
      "\"We host an annual family appreciation picnic—it's become our biggest referral generator.\""
    ],
    pitfalls: [
      {
        mistake: "Only surveying families when you think things are going well",
        consequence: "You miss problems until they escalate to complaints or terminations",
        solution: "Survey consistently every quarter regardless of perceived satisfaction levels"
      },
      {
        mistake: "Collecting feedback but not acting on it",
        consequence: "Families feel ignored and stop providing input",
        solution: "Close the loop: Share what changes you made based on feedback"
      },
      {
        mistake: "Only communicating when there's a problem",
        consequence: "Families associate your calls with bad news",
        solution: "Share positive updates, achievements, and good news regularly"
      }
    ],
    scenarios: [
      {
        situation: "A guardian complains that their family member isn't making progress on ISP goals.",
        response: "Schedule an in-person meeting within 48 hours. Review goals together, acknowledge concerns, and collaboratively adjust the plan. Document everything and follow up in 2 weeks.",
        outcome: "The family feels heard, goals are realigned, and you've demonstrated responsiveness that builds long-term trust."
      },
      {
        situation: "Your satisfaction survey shows declining scores over the past two quarters.",
        response: "Conduct individual follow-up calls with low scorers, identify patterns, and present findings to your team with an action plan. Communicate changes to all families.",
        outcome: "Proactive response prevents attrition and shows families you take their feedback seriously."
      }
    ],
    tools: [
      {
        name: "Family Satisfaction Survey",
        description: "Quarterly survey template to measure and track satisfaction",
        template: "[AGENCY NAME] FAMILY SATISFACTION SURVEY\n\nIndividual Served: _______________ Date: _______________\nRelationship to Individual: _______________\n\nPlease rate the following (1=Poor, 5=Excellent):\n\nSERVICE QUALITY:\n___ Staff treat my family member with dignity and respect\n___ Services are delivered as scheduled\n___ Staff are knowledgeable and well-trained\n___ My family member is making progress on goals\n\nCOMMUNICATION:\n___ I receive regular updates about services\n___ Staff respond promptly to my questions/concerns\n___ I feel comfortable raising issues with the agency\n___ The agency keeps me informed of changes\n\nOVERALL:\n___ I am satisfied with services overall\n___ I would recommend this agency to others\n\nWhat does our agency do well?\n_____________________________________________\n\nWhat could we improve?\n_____________________________________________\n\nMay we contact you to discuss your feedback? [ ] Yes [ ] No\n\nThank you for helping us improve!"
      },
      {
        name: "Satisfaction Improvement Tracker",
        description: "Track concerns and resolution actions",
        template: "SATISFACTION ISSUE TRACKER\n\nDATE RECEIVED: _______________\nFAMILY/INDIVIDUAL: _______________\nREPORTED BY: _______________\nISSUE TYPE: [ ] Service Quality [ ] Communication [ ] Staff [ ] Other\n\nISSUE DESCRIPTION:\n_____________________________________________\n\nROOT CAUSE IDENTIFIED:\n_____________________________________________\n\nACTION PLAN:\n| Action | Responsible Party | Due Date | Status |\n|--------|-------------------|----------|--------|\n|        |                   |          |        |\n|        |                   |          |        |\n\nFOLLOW-UP CONTACT:\nDate: _______________ Method: [ ] Phone [ ] In-Person [ ] Email\nFamily Response: _______________\n\nRESOLUTION CONFIRMED: [ ] Yes [ ] No\nDate Closed: _______________\n\nLESSONS LEARNED / SYSTEMIC CHANGES:\n_____________________________________________"
      }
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
    ],
    examples: [
      "\"We assign primary and backup DSPs to each individual—families know exactly who to expect and who to call if there's an absence.\"",
      "\"When an individual's needs change, we proactively schedule an ISP review rather than waiting for the annual meeting.\"",
      "\"Our retention rate jumped from 78% to 94% after we implemented consistent staff assignments.\""
    ],
    pitfalls: [
      {
        mistake: "Rotating staff frequently to 'cross-train'",
        consequence: "Individuals never build rapport with caregivers, leading to behavioral issues and family frustration",
        solution: "Prioritize consistency; cross-train through overlap shifts, not full rotations"
      },
      {
        mistake: "Waiting for annual ISP meetings to address changing needs",
        consequence: "Services become misaligned, families seek other providers",
        solution: "Request ISP amendments proactively whenever significant changes occur"
      },
      {
        mistake: "Ignoring small complaints because 'it's not a big deal'",
        consequence: "Small issues compound into major dissatisfaction",
        solution: "Address every concern within 48 hours, no matter how small"
      }
    ],
    scenarios: [
      {
        situation: "A family's preferred DSP resigns unexpectedly.",
        response: "Contact the family immediately, acknowledge the loss, introduce the replacement DSP personally, and offer a transition meeting. Have the departing DSP (if possible) introduce the replacement.",
        outcome: "The family feels supported through the transition rather than blindsided, maintaining trust in your agency."
      },
      {
        situation: "An individual's health has declined, and current services no longer meet their needs.",
        response: "Proactively contact the SSA to request an ISP review. Present your observations with documentation. Propose service modifications before the family has to ask.",
        outcome: "Your proactive approach demonstrates expertise and commitment, strengthening the relationship with both the family and SSA."
      }
    ],
    tools: [
      {
        name: "Client Retention Risk Assessment",
        description: "Quarterly checklist to identify at-risk clients",
        template: `CLIENT RETENTION RISK ASSESSMENT

Individual: _______________ Date: _______________
Reviewer: _______________

RISK INDICATORS (check all that apply):
[ ] Satisfaction score below 7 (last survey)
[ ] Recent complaint or grievance filed
[ ] Staff turnover affecting this individual
[ ] Missed or cancelled services in past 30 days
[ ] ISP goals not being met
[ ] Family communication has decreased
[ ] Competing provider has contacted family
[ ] Individual's needs have significantly changed
[ ] Billing or service authorization issues
[ ] Family requested meeting to 'discuss services'

RISK LEVEL:
[ ] Low (0-2 indicators) - Standard monitoring
[ ] Medium (3-4 indicators) - Schedule family check-in
[ ] High (5+ indicators) - Immediate intervention required

ACTION PLAN FOR MEDIUM/HIGH RISK:
_____________________________________________
_____________________________________________

FOLLOW-UP DATE: _______________
ASSIGNED TO: _______________`
      },
      {
        name: "Staff Consistency Tracker",
        description: "Monitor staff assignment stability",
        template: `STAFF CONSISTENCY TRACKER

Individual: _______________
Preferred Staff: 1. _______________ 2. _______________

MONTHLY CONSISTENCY LOG:
| Week | Scheduled Staff | Actual Staff | Variance Reason |
|------|-----------------|--------------|-----------------|
| 1    |                 |              |                 |
| 2    |                 |              |                 |
| 3    |                 |              |                 |
| 4    |                 |              |                 |

CONSISTENCY RATE: _____% (Target: 85%+)

If below 85%, action required:
[ ] Review scheduling process
[ ] Address staff availability issues
[ ] Hire/train backup staff
[ ] Communicate with family about challenges

NOTES:
_____________________________________________`
      }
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
    ],
    examples: [
      "\"We send quarterly updates to every SSA who has referred to us—they love hearing about the progress their referrals are making.\"",
      "\"After implementing a thank-you note system, our SSA referrals increased 40% in six months.\"",
      "\"We volunteer to mentor new providers through the County Board—it positions us as experts and builds goodwill.\""
    ],
    pitfalls: [
      {
        mistake: "Only contacting SSAs when you need referrals or have capacity",
        consequence: "SSAs feel used and refer to more engaged providers",
        solution: "Check in quarterly even when census is full; share updates on individuals you serve"
      },
      {
        mistake: "Not tracking which referral sources are most productive",
        consequence: "You waste time on low-yield relationships while neglecting top referrers",
        solution: "Track referral source, conversion rate, and retention by source"
      },
      {
        mistake: "Sharing success stories without proper consent",
        consequence: "HIPAA violation and damaged trust",
        solution: "Always obtain written consent before sharing any identifying information"
      }
    ],
    scenarios: [
      {
        situation: "An SSA who referred three individuals to you last year hasn't sent any referrals recently.",
        response: "Call to check in: \"I wanted to thank you for the referrals last year—they're all doing great. I also wanted to see if there's anything we could do better to serve your caseload.\"",
        outcome: "You learn the SSA has been overwhelmed with a new caseload. Your check-in reminds them you exist and opens dialogue about their current needs."
      },
      {
        situation: "A satisfied family asks how they can help your agency grow.",
        response: "Provide a simple referral card and say: \"If you know other families seeking services, we'd be honored if you'd share our information. Word-of-mouth is our best marketing.\"",
        outcome: "Family referrals convert at 80%+ because they come with built-in trust."
      }
    ],
    tools: [
      {
        name: "SSA Relationship Maintenance Calendar",
        description: "Schedule regular touchpoints with referral sources",
        template: `SSA RELATIONSHIP CALENDAR

SSA NAME: _______________
COUNTY: _______________
SPECIALTY: _______________
LAST REFERRAL: _______________

QUARTERLY TOUCHPOINT SCHEDULE:
| Quarter | Activity | Date Completed | Notes |
|---------|----------|----------------|-------|
| Q1      | Thank-you card + update | | |
| Q2      | Coffee meeting or call | | |
| Q3      | Share success story | | |
| Q4      | Holiday card + capacity update | | |

REFERRAL HISTORY:
| Date | Individual | Service Type | Status | Still Active? |
|------|------------|--------------|--------|---------------|
|      |            |              |        |               |
|      |            |              |        |               |

RELATIONSHIP NOTES:
• Personal details (birthday, interests): _______________
• Preferences (email vs. call): _______________
• Key concerns/priorities: _______________

NEXT SCHEDULED CONTACT: _______________`
      },
      {
        name: "Success Story Template",
        description: "Share outcomes with referral sources (with consent)",
        template: `SUCCESS STORY SHARING TEMPLATE

CONSENT OBTAINED: [ ] Yes (attach form)

INDIVIDUAL IDENTIFIER: [Use initials or pseudonym]

BACKGROUND (2-3 sentences):
When [Individual] came to us in [date], they were...

SERVICES PROVIDED:
• [Service 1]
• [Service 2]

OUTCOMES ACHIEVED:
• [Measurable outcome 1]
• [Measurable outcome 2]
• [Quality of life improvement]

FAMILY QUOTE (with permission):
"_______________________________________________"

KEY SUCCESS FACTORS:
What made this outcome possible?
_______________________________________________

TO SHARE WITH:
[ ] Referring SSA  [ ] County Board  [ ] Website (anonymized)
[ ] Family Newsletter  [ ] Provider Fair Materials

DATE SHARED: _______________ SHARED BY: _______________`
      }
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
    ],
    examples: [
      "\"We redesigned our website to highlight our autism specialization—now 60% of new inquiries specifically mention that expertise.\"",
      "\"Presenting at the Ohio Provider Resource Association conference led to three new County Board relationships.\"",
      "\"Our monthly Facebook posts showcasing (anonymized) success stories generate 2-3 family inquiries per month.\""
    ],
    pitfalls: [
      {
        mistake: "Having an outdated website with incorrect contact information",
        consequence: "Referrals go to competitors; you appear unprofessional",
        solution: "Review website quarterly; update services, contact info, and staff photos"
      },
      {
        mistake: "Marketing everything to everyone",
        consequence: "You blend in with every other provider; no differentiation",
        solution: "Identify 2-3 specializations and build your marketing around them"
      },
      {
        mistake: "Ignoring online reviews and reputation",
        consequence: "Negative reviews deter referrals; families research online",
        solution: "Monitor Google, Facebook, and request reviews from satisfied families"
      }
    ],
    scenarios: [
      {
        situation: "A competitor has a much stronger online presence and is attracting families who might otherwise choose you.",
        response: "Invest in your digital presence: Update website with testimonials, create a Google Business profile, post monthly on social media, and encourage satisfied families to leave reviews.",
        outcome: "Within 6 months, your online visibility improves, and families mention finding you through Google search."
      },
      {
        situation: "You're invited to present at a County Board family event but have never done public speaking.",
        response: "Accept the invitation. Prepare a 15-minute presentation on a topic you know well (e.g., 'Questions to Ask When Choosing a Provider'). Practice with your team. Bring materials.",
        outcome: "Your presentation establishes you as an expert, builds County Board relationship, and introduces you directly to families seeking services."
      }
    ],
    tools: [
      {
        name: "Website Audit Checklist",
        description: "Quarterly review to ensure website effectiveness",
        template: `WEBSITE AUDIT CHECKLIST

Date: _______________ Reviewed By: _______________

BASIC INFORMATION (verify accuracy):
[ ] Agency name, address, phone correct
[ ] Email address works (test it)
[ ] Hours of operation current
[ ] Service area/counties listed
[ ] Services offered accurately described

CONTENT QUALITY:
[ ] No broken links
[ ] No outdated information (dates, events)
[ ] Staff photos current
[ ] Testimonials current (within 2 years)
[ ] Mobile-friendly (test on phone)

CREDIBILITY ELEMENTS:
[ ] DODD certification mentioned
[ ] Staff credentials highlighted
[ ] Specializations clearly stated
[ ] Contact form works (test it)
[ ] Response time promised is accurate

SEO BASICS:
[ ] Agency appears on Google search "[County] DD provider"
[ ] Google Business profile claimed and updated
[ ] County Board directory links to correct URL

ACTION ITEMS:
| Issue Found | Fix Required | Assigned To | Due Date |
|-------------|--------------|-------------|----------|
|             |              |             |          |
|             |              |             |          |

NEXT AUDIT DATE: _______________`
      },
      {
        name: "Speaking Engagement Tracker",
        description: "Track and plan conference/event presentations",
        template: `SPEAKING ENGAGEMENT TRACKER

ANNUAL GOAL: _____ presentations

UPCOMING OPPORTUNITIES:
| Event | Date | Audience | Topic | Status |
|-------|------|----------|-------|--------|
| OPRA Conference | | Providers | | [ ] Submit proposal |
| County Board Family Night | | Families | | [ ] Volunteer |
| Transition Fair | | Families/Schools | | [ ] Request table |

COMPLETED PRESENTATIONS:
| Date | Event | Topic | Audience Size | Leads Generated |
|------|-------|-------|---------------|-----------------|
|      |       |       |               |                 |

PRESENTATION TOPICS (ready to deliver):
[ ] Choosing a DD Provider: Questions to Ask
[ ] Understanding Your Rights Under Ohio DD Law
[ ] [Your Specialization] Best Practices
[ ] Transition Planning: What Families Need to Know

MATERIALS INVENTORY:
[ ] PowerPoint templates
[ ] Handouts (qty: ____)
[ ] Business cards (qty: ____)
[ ] Capability sheets (qty: ____)`
      }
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
    ],
    examples: [
      "\"We contact every waitlisted family monthly with an update—even if it's just 'no change yet.' They appreciate being remembered.\"",
      "\"Our waitlist dashboard shows us exactly who's been waiting longest and who has urgent needs.\"",
      "\"When our waitlist exceeded 10 families, we started planning to hire two new DSPs—that waitlist funded our expansion.\""
    ],
    pitfalls: [
      {
        mistake: "Adding families to a waitlist and then forgetting about them",
        consequence: "Families feel ignored and find another provider; you lose future revenue",
        solution: "Set calendar reminders for monthly waitlist outreach"
      },
      {
        mistake: "Promising timeline estimates you can't keep",
        consequence: "Families become frustrated and complain to SSAs",
        solution: "Provide conservative estimates and communicate proactively if delays occur"
      },
      {
        mistake: "Not having criteria for waitlist prioritization",
        consequence: "You can't explain why some families wait longer than others",
        solution: "Document clear, fair criteria (urgency, service type, date added)"
      }
    ],
    scenarios: [
      {
        situation: "Your waitlist has grown to 15 families, but you're hesitant to hire more staff because you're unsure if the demand will last.",
        response: "Analyze your waitlist: How many have confirmed funding? What services do they need? Create a hiring plan triggered when waitlist hits 10 confirmed families.",
        outcome: "You expand strategically rather than reactively, maintaining quality while capturing growth opportunities."
      },
      {
        situation: "A waitlisted family calls, frustrated that they've been waiting 4 months while they see you posting about accepting new clients.",
        response: "Apologize for the confusion and explain your capacity by service type. If they qualify for an opening, prioritize them. If not, provide a clear explanation and realistic timeline.",
        outcome: "Transparent communication salvages the relationship. The family understands and appreciates your honesty."
      }
    ],
    tools: [
      {
        name: "Waitlist Management Spreadsheet",
        description: "Track and prioritize waitlisted families",
        template: `WAITLIST MANAGEMENT TRACKER

Last Updated: _______________

WAITLIST ENTRIES:
| # | Date Added | Family Name | Contact | Service Needed | Urgency | SSA | Funding Status | Last Contact | Notes |
|---|------------|-------------|---------|----------------|---------|-----|----------------|--------------|-------|
| 1 |            |             |         |                | H/M/L   |     | [ ] Confirmed    |              |       |
| 2 |            |             |         |                | H/M/L   |     | [ ] Confirmed    |              |       |
| 3 |            |             |         |                | H/M/L   |     | [ ] Confirmed    |              |       |

PRIORITIZATION CRITERIA:
1. High Urgency (safety concerns, loss of current provider)
2. Confirmed funding
3. Date added to waitlist
4. Service type match

CAPACITY DASHBOARD:
Current Census: _____ | Capacity: _____ | Openings: _____

WAITLIST BY SERVICE TYPE:
• Homemaker/Personal Care: _____
• Day Services: _____
• Residential: _____
• Respite: _____

EXPANSION TRIGGER: When waitlist exceeds _____ confirmed families, initiate hiring process.`
      },
      {
        name: "Waitlist Communication Templates",
        description: "Monthly outreach templates for waitlisted families",
        template: `WAITLIST COMMUNICATION TEMPLATES

INITIAL WAITLIST CONFIRMATION:
Dear [Family Name],

Thank you for your interest in [Agency Name]. We've added [Individual Name] to our waitlist for [service type].

Current waitlist position: #___
Estimated wait time: [X-Y months] (this is an estimate and may change)

We will contact you monthly with updates. In the meantime, please let us know if:
• Your contact information changes
• Your service needs change
• You find services elsewhere

We look forward to serving your family.
[Signature]

---

MONTHLY UPDATE (No Change):
Dear [Family Name],

This is your monthly update regarding [Individual Name]'s place on our waitlist.

Current status: Waitlist position #___
Estimated availability: [Month/timeframe]

Nothing has changed since our last update. We continue to keep you in mind as capacity opens.

Please reply to confirm your continued interest.
[Signature]

---

CAPACITY AVAILABLE:
Dear [Family Name],

Great news! We have capacity available for [service type] and would like to schedule an intake meeting for [Individual Name].

Please contact us within 5 business days at [phone] or [email] to schedule.

We look forward to welcoming you to [Agency Name]!
[Signature]`
      }
    ]
  },
  {
    id: "open-house",
    title: "Open House Events",
    icon: Building2,
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
    description: "Showcase your agency and build community connections",
    tips: [
      "Host annual or semi-annual open house events",
      "Invite families, SSAs, County Board staff, and referral partners",
      "Showcase your facility, staff, and services",
      "Provide refreshments and tour opportunities",
      "Collect contact information from attendees"
    ],
    examples: [
      "\"Our annual open house brings in 40+ families and consistently generates 5-7 new referrals within the following month.\"",
      "\"We partnered with the County Board to co-host an open house—they promoted it to all families in their system.\"",
      "\"Our spring open house features staff introductions, activity demonstrations, and testimonials from current families.\""
    ],
    pitfalls: [
      {
        mistake: "Hosting an open house without proper planning or promotion",
        consequence: "Low attendance makes your agency look unsuccessful",
        solution: "Start planning 2-3 months ahead; promote through SSAs, County Boards, social media, and current families"
      },
      {
        mistake: "Focusing only on facility tours without showcasing outcomes",
        consequence: "Visitors remember the building but not what makes you special",
        solution: "Include success stories, staff introductions, and demonstrations of how you support individuals"
      },
      {
        mistake: "Not having a follow-up plan for attendees",
        consequence: "Interest generated at the event fades without action",
        solution: "Collect contact info, send thank-you emails within 48 hours, and schedule follow-up calls with interested families"
      }
    ],
    scenarios: [
      {
        situation: "You want to host your first open house but don't know where to start.",
        response: "Pick a date 3 months out. Create a planning checklist covering: invitations, refreshments, tours, staff assignments, materials, and follow-up plan. Partner with your County Board for promotion.",
        outcome: "A well-organized event establishes your agency's professionalism and generates meaningful connections."
      },
      {
        situation: "Your last open house had poor attendance despite your promotion efforts.",
        response: "Survey past attendees and non-attendees about timing and barriers. Consider partnering with another agency or organization to combine audiences. Offer an incentive like a raffle or giveaway.",
        outcome: "Improved attendance through better timing and partnership amplifies your reach and impact."
      }
    ],
    tools: [
      {
        name: "Open House Planning Checklist",
        description: "Comprehensive planning guide for hosting a successful open house",
        template: `OPEN HOUSE PLANNING CHECKLIST

EVENT DATE: _______________ TIME: _______________
LOCATION: _______________
TARGET ATTENDANCE: _____

12 WEEKS BEFORE:
[ ] Set date and time (avoid holidays, consider SSA schedules)
[ ] Reserve venue/confirm facility availability
[ ] Create budget (refreshments, materials, decorations)
[ ] Identify staff assignments

8 WEEKS BEFORE:
[ ] Design invitation/flyer
[ ] Create attendee registration form
[ ] Draft social media posts
[ ] Contact County Board about promotion
[ ] Reach out to SSAs personally

4 WEEKS BEFORE:
[ ] Send formal invitations to:
  [ ] Current families [ ] Waitlisted families [ ] SSAs
  [ ] County Board staff [ ] Referral partners
[ ] Post on social media
[ ] Order refreshments
[ ] Prepare presentation materials
[ ] Plan tour route

1 WEEK BEFORE:
[ ] Confirm RSVPs and adjust refreshments
[ ] Brief all staff on roles and talking points
[ ] Prepare sign-in sheet/contact collection
[ ] Test A/V equipment if presenting
[ ] Clean and prepare facility
[ ] Print materials and name tags

DAY OF EVENT:
[ ] Set up refreshments, signage, and materials
[ ] Assign greeters at entrance
[ ] Conduct tours at scheduled intervals
[ ] Collect contact information from all attendees
[ ] Take photos (with permission)

AFTER EVENT:
[ ] Send thank-you emails within 48 hours
[ ] Follow up with interested families within 1 week
[ ] Share photos on social media
[ ] Debrief with staff—what worked, what to improve
[ ] Document lessons learned for next event`
      },
      {
        name: "Open House Follow-Up Template",
        description: "Post-event outreach to convert attendees to clients",
        template: `OPEN HOUSE FOLLOW-UP TEMPLATES

THANK-YOU EMAIL (Send within 48 hours):
Subject: Thank You for Visiting [Agency Name]!

Dear [Name],

Thank you for attending our open house on [date]. We enjoyed meeting you and [sharing our services / answering your questions / showing you our facility].

[If they expressed interest:]
You mentioned interest in [service type] for [individual]. I'd love to schedule a time to discuss how we can support your family. Please reply with your availability, or call me at [phone].

[If general attendance:]
If you have any questions about our services, please don't hesitate to reach out. We'd be honored to support your family when the time is right.

Warm regards,
[Your Name]
[Agency Name]
[Phone] | [Email]

---

PHONE FOLLOW-UP SCRIPT (1 week after event):
"Hi [Name], this is [Your Name] from [Agency Name]. I wanted to follow up from our open house last week. Did you have any questions about what you saw or learned? ... [Listen and respond] ... Would it be helpful to schedule a meeting to discuss your family's specific situation?"

---

FOLLOW-UP TRACKER:
| Attendee | Contact Info | Interest Level | Follow-Up Date | Outcome |
|----------|--------------|----------------|----------------|---------|
|          |              | Hot/Warm/Cool  |                |         |
|          |              |                |                |         |`
      }
    ]
  },
  {
    id: "client-surveys-sustaining",
    title: "Pre & Post Service Surveys",
    icon: ClipboardList,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    description: "Measure service impact and demonstrate continuous improvement",
    tips: [
      "Use annual pre/post surveys to track progress over time",
      "Compare year-over-year data to identify trends",
      "Share improvement metrics with SSAs during reviews",
      "Use survey data in marketing materials (aggregated)",
      "Create action plans based on survey findings"
    ],
    examples: [
      "\"Our annual comparison report shows 94% of families report improved quality of life—this data helped us win a County Board contract.\"",
      "\"We share our aggregated satisfaction scores in our capability statement—it differentiates us from competitors.\"",
      "\"Survey data revealed families wanted more communication, so we implemented monthly progress reports.\""
    ],
    pitfalls: [
      {
        mistake: "Surveying but not analyzing or acting on results",
        consequence: "Missed improvement opportunities and wasted family time",
        solution: "Schedule quarterly review of survey data with action item creation"
      },
      {
        mistake: "Only sharing positive survey results",
        consequence: "You miss opportunities to demonstrate improvement over time",
        solution: "Share challenges AND how you addressed them—it shows responsiveness"
      },
      {
        mistake: "Using generic surveys that don't match your services",
        consequence: "Data doesn't reflect what matters to your specific population",
        solution: "Customize surveys to your service types and population served"
      }
    ],
    scenarios: [
      {
        situation: "Your annual survey shows communication scores dropped from 4.2 to 3.8 this year.",
        response: "Conduct follow-up interviews with low scorers to identify specific issues. Implement targeted improvements (e.g., family portal, weekly updates). Track metrics monthly until scores improve.",
        outcome: "Next quarter's survey shows communication scores back to 4.0, demonstrating responsiveness to feedback."
      },
      {
        situation: "An SSA asks for evidence that your services make a difference during a provider review meeting.",
        response: "Present your pre/post comparison data showing measurable improvements in goal achievement, quality of life scores, and family satisfaction. Include specific examples.",
        outcome: "The SSA is impressed by your data-driven approach and increases referrals to your agency."
      }
    ],
    tools: [
      {
        name: "Annual Pre-Service Assessment",
        description: "Beginning of year baseline for annual service planning",
        template: `ANNUAL PRE-SERVICE ASSESSMENT
[Agency Name] - Beginning of Service Year

Individual: _______________ Assessment Date: _______________
Completed By: _______________ Service Year: _______________

CURRENT STATUS BASELINE

Independence Level (1=Full Support, 5=Independent):
___ Daily living skills (hygiene, meals, household)
___ Community participation
___ Social skills and relationships
___ Communication
___ Health management
___ Safety awareness

Quality of Life Indicators (1=Poor, 5=Excellent):
___ Overall happiness/contentment
___ Engagement in preferred activities
___ Social connections
___ Community involvement
___ Choice and self-determination

GOALS FOR THIS YEAR

Priority Goal 1: _______________________________________________
How will we measure success? _______________________________________________
Target date: _______________

Priority Goal 2: _______________________________________________
How will we measure success? _______________________________________________
Target date: _______________

Priority Goal 3: _______________________________________________
How will we measure success? _______________________________________________
Target date: _______________

FAMILY/GUARDIAN PRIORITIES THIS YEAR

What is most important to focus on this year?
_______________________________________________

What concerns do you have for the coming year?
_______________________________________________

SERVICE EXPECTATIONS

Communication preference: [ ] Weekly [ ] Monthly [ ] Quarterly [ ] As needed
Preferred meeting frequency: [ ] Monthly [ ] Quarterly [ ] Semi-annual

Baseline Satisfaction (1=Very Dissatisfied, 5=Very Satisfied):
___ Current services overall
___ Staff consistency
___ Progress toward goals
___ Agency communication

Signatures:
Family/Guardian: _______________ Date: _______________
Agency Representative: _______________ Date: _______________`
      },
      {
        name: "Annual Post-Service Review",
        description: "End of year assessment comparing to baseline",
        template: `ANNUAL POST-SERVICE REVIEW
[Agency Name] - End of Service Year

Individual: _______________ Review Date: _______________
Completed By: _______________ Service Year: _______________

PROGRESS COMPARISON (vs. Beginning of Year Assessment)

Independence Level Changes:
| Area | Start of Year | End of Year | Change |
|------|---------------|-------------|--------|
| Daily living skills |   |   | +/- |
| Community participation |   |   | +/- |
| Social skills |   |   | +/- |
| Communication |   |   | +/- |
| Health management |   |   | +/- |
| Safety awareness |   |   | +/- |

Quality of Life Changes:
| Indicator | Start of Year | End of Year | Change |
|-----------|---------------|-------------|--------|
| Happiness/contentment |   |   | +/- |
| Activity engagement |   |   | +/- |
| Social connections |   |   | +/- |
| Community involvement |   |   | +/- |
| Self-determination |   |   | +/- |

GOAL ACHIEVEMENT

Goal 1: _______________________________________________
Status: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met
Evidence: _______________________________________________

Goal 2: _______________________________________________
Status: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met
Evidence: _______________________________________________

Goal 3: _______________________________________________
Status: [ ] Exceeded [ ] Met [ ] Partially Met [ ] Not Met
Evidence: _______________________________________________

SERVICE SATISFACTION (1=Very Dissatisfied, 5=Very Satisfied)

___ Services overall
___ Staff consistency
___ Progress toward goals
___ Agency communication
___ Would recommend to others (1=Never, 10=Absolutely)

YEAR IN REVIEW

Greatest achievements this year:
_______________________________________________

Areas needing more focus next year:
_______________________________________________

Family feedback/comments:
_______________________________________________

NEXT YEAR PLANNING

Recommended focus areas: _______________________________________________
Proposed goals: _______________________________________________

Signatures:
Family/Guardian: _______________ Date: _______________
Agency Representative: _______________ Date: _______________`
      }
    ]
  }
];

const TTS_SCRIPTS = {
  starting: `Building your client base is essential when starting an HCBS provider agency. Clients are the lifeblood of your business. Focus on four key areas: First, build relationships with Service and Support Administrators or MCO care coordinators. They coordinate services and make referrals. Second, establish County Board partnerships by registering on provider directories and attending community events. Third, develop referral networks with hospitals, schools, and other providers. Finally, make great first impressions by responding quickly and setting realistic expectations.`,
  sustaining: `Getting and retaining clients is critical for sustaining your agency. Focus on client satisfaction through regular surveys and prompt issue resolution. Implement retention best practices like consistent staffing and adapting to changing needs. Cultivate referrals by maintaining SSA and MCO relationships and sharing success stories. Market your established agency through your website and community presence. Manage your waitlist strategically to plan for growth. Finally, host open house events to showcase your agency and build community connections.`
};

// Map strategy IDs to provider data keys
const STRATEGY_TO_PROVIDER_KEY: Record<string, keyof typeof PROVIDER_CLIENT_ACQUISITION_DATA["group-home"]> = {
  "ssa-relationships": "ssaRelationships",
  "county-boards": "countyBoards",
  "referral-networks": "referralNetworks",
  "open-house-starting": "openHouse",
  "open-house-sustaining": "openHouse",
  "client-surveys-starting": "surveys",
  "client-surveys-sustaining": "surveys",
};

export function ClientAcquisitionSection({ mode }: ClientAcquisitionSectionProps) {
  const { getProviderInfo, selectedProvider } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedTab, setSelectedTab] = useState<Record<string, string>>({});
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(false);

  const baseStrategies = mode === "starting" ? STARTING_STRATEGIES : SUSTAINING_STRATEGIES;
  const title = mode === "starting" ? "Building Your Client Base" : "Getting & Retaining Clients";
  const description = mode === "starting" 
    ? "Clients are the lifeblood of your agency—build your referral network from day one"
    : "Strategies to grow your client base and maintain strong relationships";

  // Merge provider-specific data with generic strategies
  const strategies = useMemo(() => {
    if (!selectedProvider) return baseStrategies;
    
    const providerData = PROVIDER_CLIENT_ACQUISITION_DATA[selectedProvider];
    if (!providerData) return baseStrategies;

    return baseStrategies.map(strategy => {
      const providerKey = STRATEGY_TO_PROVIDER_KEY[strategy.id];
      if (!providerKey) return strategy;

      const providerOverrides = providerData[providerKey];
      if (!providerOverrides) return strategy;

      // Special handling for open house - check if applicable
      if (providerKey === "openHouse" && "applicable" in providerOverrides) {
        const openHouseData = providerOverrides as { 
          applicable: boolean; 
          alternativeTitle?: string;
          tips?: string[];
          examples?: string[];
          pitfalls?: { mistake: string; consequence: string; solution: string }[];
          scenarios?: { situation: string; response: string; outcome: string }[];
        };
        
        if (!openHouseData.applicable) {
          return {
            ...strategy,
            title: openHouseData.alternativeTitle || strategy.title,
            tips: openHouseData.tips || strategy.tips,
            examples: openHouseData.examples || strategy.examples,
            pitfalls: openHouseData.pitfalls || strategy.pitfalls,
            scenarios: openHouseData.scenarios || strategy.scenarios,
          };
        }
      }

      // Merge provider-specific overrides with generic data
      return {
        ...strategy,
        tips: (providerOverrides as any).tips || strategy.tips,
        examples: (providerOverrides as any).examples || strategy.examples,
        pitfalls: (providerOverrides as any).pitfalls || strategy.pitfalls,
        scenarios: (providerOverrides as any).scenarios || strategy.scenarios,
      };
    });
  }, [selectedProvider, baseStrategies]);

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
        <div className="flex items-start justify-between gap-4">
          <button 
            onClick={toggleSectionCollapse}
            className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity flex-1"
          >
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="flex items-center gap-1 sm:gap-2 text-base sm:text-lg md:text-xl flex-wrap">
                <span className="whitespace-nowrap">{title}</span>
                {providerInfo && (
                  <Badge variant="outline" className={cn("text-[10px] sm:text-xs", providerInfo.color, providerInfo.bgColor)}>
                    {providerInfo.shortLabel}
                  </Badge>
                )}
                <Badge variant="secondary" className="text-[10px] sm:text-xs hidden sm:inline-flex">Essential</Badge>
              </CardTitle>
              {!isSectionCollapsed && (
                <CardDescription className="mt-1">{description}</CardDescription>
              )}
            </div>
          </button>
          <div className="flex items-center gap-1 shrink-0">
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
            <button
              onClick={toggleSectionCollapse}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            >
              <ChevronDown className={cn(
                "w-5 h-5 md:w-6 md:h-6 text-muted-foreground transition-transform",
                !isSectionCollapsed && "rotate-180"
              )} />
            </button>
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
              <div className="flex items-start gap-3 p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                <Lightbulb className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm text-slate-900">
                    Remember: Clients are the Lifeblood of Your Agency
                  </p>
                  <p className="text-sm text-slate-900 mt-1">
                    {mode === "starting" 
                      ? "Start building relationships before you're certified—SSAs need to know you exist before they can refer."
                      : "A strong retention rate (90%+) is more valuable than constantly chasing new referrals."}
                  </p>
                </div>
              </div>

              {/* Provider-Specific Client Strategies */}
              {selectedProvider && PROVIDER_CLIENT_STRATEGIES[selectedProvider] && (
                <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                  <div className="flex items-center gap-2 mb-3">
                    {providerInfo && (
                      <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                        {providerInfo.shortLabel}
                      </Badge>
                    )}
                    <span className="text-sm font-medium text-slate-900">Client Acquisition Tips</span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Primary Sources</p>
                      <ul className="space-y-1">
                        {PROVIDER_CLIENT_STRATEGIES[selectedProvider].primarySources.map((source, i) => (
                          <li key={i} className="text-sm flex items-start gap-2 text-slate-900">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-1" />
                            {source}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Key Relationships</p>
                      <ul className="space-y-1">
                        {PROVIDER_CLIENT_STRATEGIES[selectedProvider].keyRelationships.map((rel, i) => (
                          <li key={i} className="text-sm flex items-start gap-2 text-slate-900">
                            <Handshake className="w-3 h-3 text-primary shrink-0 mt-1" />
                            {rel}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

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
                                <p className="text-sm text-foreground">{strategy.description}</p>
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
                                            <span className="text-xs text-foreground">
                                              <strong>Consequence:</strong> {pitfall.consequence}
                                            </span>
                                          </div>
                                          <div className="flex items-start gap-2">
                                            <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                                            <span className="text-xs text-foreground">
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
                                            <div className="flex items-center gap-1">
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => copyToClipboard(tool.template!)}
                                                className="text-xs"
                                              >
                                                <Download className="h-3 w-3 mr-1" />
                                                Copy
                                              </Button>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => downloadAsPDF(tool.name, tool.template!)}
                                                className="text-xs"
                                              >
                                                <Printer className="h-3 w-3 mr-1" />
                                                PDF
                                              </Button>
                                            </div>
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
