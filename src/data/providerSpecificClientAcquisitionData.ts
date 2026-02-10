import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

// Provider-specific strategies for each client acquisition section
export interface ProviderStrategyOverrides {
  ssaRelationships?: {
    tips?: string[];
    examples?: string[];
    pitfalls?: { mistake: string; consequence: string; solution: string }[];
    scenarios?: { situation: string; response: string; outcome: string }[];
  };
  countyBoards?: {
    tips?: string[];
    examples?: string[];
    pitfalls?: { mistake: string; consequence: string; solution: string }[];
    scenarios?: { situation: string; response: string; outcome: string }[];
  };
  referralNetworks?: {
    tips?: string[];
    examples?: string[];
    pitfalls?: { mistake: string; consequence: string; solution: string }[];
    scenarios?: { situation: string; response: string; outcome: string }[];
  };
  openHouse?: {
    applicable: boolean;
    alternativeTitle?: string;
    tips?: string[];
    examples?: string[];
    pitfalls?: { mistake: string; consequence: string; solution: string }[];
    scenarios?: { situation: string; response: string; outcome: string }[];
  };
  surveys?: {
    tips?: string[];
    examples?: string[];
    pitfalls?: { mistake: string; consequence: string; solution: string }[];
    scenarios?: { situation: string; response: string; outcome: string }[];
  };
}

export const PROVIDER_CLIENT_ACQUISITION_DATA: Record<ServiceProviderTypeId, ProviderStrategyOverrides> = {
  "adult-day": {
    ssaRelationships: {
      tips: [
        "Introduce yourself to SSAs managing individuals who need day programming",
        "Highlight your activity programming, meals, and transportation options",
        "Share your participant-to-staff ratios and specialized programs",
        "Ask what day programming gaps exist in their county",
        "Offer facility tours during active program hours"
      ],
      examples: [
        "\"We offer structured programming from 8am-4pm with hot meals, music therapy, and community outings. I'd love to show you our facility during an active session.\"",
        "\"Our Adult Day program serves individuals with dementia and developmental disabilities—we have specialized activities for both populations.\"",
        "\"We provide transportation within a 15-mile radius at no additional cost to families.\""
      ],
      pitfalls: [
        {
          mistake: "Not offering facility tours during program hours",
          consequence: "SSAs can't see your programming in action and may not trust your quality",
          solution: "Schedule SSA visits during active programming so they see engaged participants"
        },
        {
          mistake: "Focusing only on medical monitoring rather than enrichment",
          consequence: "Families want more than supervision—they want quality of life",
          solution: "Highlight activities, social engagement, and community outings alongside health monitoring"
        }
      ],
      scenarios: [
        {
          situation: "An SSA asks about your program's approach to participants with behavioral challenges.",
          response: "\"We have trained staff in behavioral support techniques and maintain a 1:4 ratio for participants needing additional support. May I show you our behavior support plans and how we implement them?\"",
          outcome: "The SSA feels confident referring individuals with behavioral needs, expanding your potential participant base."
        }
      ]
    },
    countyBoards: {
      tips: [
        "Register for County Board day services provider directories",
        "Attend Adult Day provider coalition meetings",
        "Offer to host family information nights at your facility",
        "Build relationships with Waiver coordinators who authorize day services"
      ],
      examples: [
        "\"I'd like to host a family information night at our facility to showcase our programs—would the County Board help promote it?\"",
        "\"Our Adult Day program just added a new sensory room—I'd love to give County Board staff a tour.\""
      ]
    },
    referralNetworks: {
      tips: [
        "Connect with senior centers and Area Agencies on Aging",
        "Network with home health agencies whose clients may benefit from day programming",
        "Build relationships with geriatric care managers",
        "Partner with memory care specialists"
      ],
      examples: [
        "\"Many of your clients could benefit from structured day programming while family caregivers work. May I leave some brochures?\"",
        "\"We offer respite for family caregivers—our Adult Day program gives them 8 hours to recharge.\""
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host an open house during program hours so visitors see active engagement",
        "Showcase your activity calendar and participant achievements",
        "Let families meet participants and see authentic interactions",
        "Demonstrate your meal program and dietary accommodations"
      ],
      examples: [
        "\"Our open house featured live music therapy—SSAs and families saw firsthand how engaged participants become.\"",
        "\"We served our lunch menu during the open house so families could taste what participants enjoy daily.\""
      ],
      scenarios: [
        {
          situation: "A family attending your open house is concerned about their loved one adjusting to a group setting.",
          response: "Offer a trial day: \"Many families share that concern. We offer a complimentary trial day so your loved one can experience our program before committing. Our staff will provide a detailed report afterward.\"",
          outcome: "The trial day removes the barrier of commitment anxiety, and 80% of trial participants become regular attendees."
        }
      ]
    },
    surveys: {
      tips: [
        "Survey caregiver goals (respite, socialization, health monitoring) during intake",
        "Track participant engagement and skill maintenance over time",
        "Measure caregiver stress reduction as an outcome",
        "Survey participants directly about favorite activities"
      ],
      examples: [
        "\"Our pre-service survey asks caregivers what a 'good day' looks like—we use this to tailor activities.\"",
        "\"We track caregiver stress scores before and after enrollment—90% report significant improvement.\""
      ]
    }
  },
  "money-manager": {
    ssaRelationships: {
      tips: [
        "Connect with SSAs managing individuals at risk of financial exploitation",
        "Emphasize your bonding, insurance, and auditing practices",
        "Offer educational presentations on identifying financial abuse",
        "Share your transparent reporting and family communication practices"
      ],
      examples: [
        "\"I specialize in Representative Payee and bill pay services. I'm bonded, insured, and provide monthly statements to families and SSAs.\"",
        "\"We noticed an increase in financial exploitation cases—I'd like to offer a training session on warning signs.\"",
        "\"Our reporting includes every transaction with receipts—complete transparency is our standard.\""
      ],
      pitfalls: [
        {
          mistake: "Not maintaining detailed documentation for every transaction",
          consequence: "SSAs and families lose trust; potential audit findings",
          solution: "Document every transaction with receipts; provide monthly statements proactively"
        },
        {
          mistake: "Taking on clients without proper conflict of interest screening",
          consequence: "Legal liability and loss of certification",
          solution: "Screen all potential clients for conflicts; refuse cases where independence is compromised"
        }
      ],
      scenarios: [
        {
          situation: "An SSA asks how you handle suspected financial exploitation by family members.",
          response: "\"We have a mandatory reporting protocol and document all concerns. We work with Adult Protective Services and communicate transparently with all parties while protecting the individual's assets.\"",
          outcome: "The SSA trusts you to handle complex situations ethically, increasing referrals of high-risk cases."
        }
      ]
    },
    countyBoards: {
      tips: [
        "Build relationships with County Board benefits coordinators",
        "Offer training on ABLE accounts and STABLE program",
        "Present at family guardian meetings on financial planning",
        "Network with County Board legal and compliance staff"
      ],
      examples: [
        "\"I'd like to present on ABLE account benefits at your next family meeting—it's underutilized and can significantly help families.\"",
        "\"Our Rep Payee services help individuals maintain SSI/SSDI benefits while managing finances responsibly.\""
      ]
    },
    referralNetworks: {
      tips: [
        "Connect with Social Security Administration field offices",
        "Build relationships with guardianship attorneys",
        "Network with Adult Protective Services caseworkers",
        "Partner with banks that serve DD population"
      ],
      examples: [
        "\"We work with SSA to ensure smooth transitions when individuals need Representative Payee services.\"",
        "\"Many guardians find financial management burdensome—we handle the day-to-day while they focus on quality of life decisions.\""
      ]
    },
    openHouse: {
      applicable: false,
      alternativeTitle: "Educational Workshops",
      tips: [
        "Host educational workshops instead of traditional open houses",
        "Present on financial exploitation prevention",
        "Offer ABLE account information sessions",
        "Provide budgeting workshops for individuals and families"
      ],
      examples: [
        "\"We host quarterly workshops on financial exploitation prevention—SSAs send their at-risk caseloads.\"",
        "\"Our 'Managing Your Money' workshop teaches individuals and families basic budgeting skills.\""
      ],
      scenarios: [
        {
          situation: "You want to increase visibility but a traditional open house doesn't fit your service model.",
          response: "Host an educational workshop on 'Protecting Vulnerable Adults from Financial Exploitation.' Invite SSAs, guardians, and Adult Protective Services staff. Provide practical tools and establish yourself as the expert.",
          outcome: "Attendees remember you as the expert; referrals increase because they trust your knowledge and ethics."
        }
      ]
    },
    surveys: {
      tips: [
        "Survey individuals and families on financial goals during intake",
        "Track bill payment timeliness and budget adherence",
        "Measure family satisfaction with communication and transparency",
        "Document any financial improvement (reduced debt, maintained benefits)"
      ],
      examples: [
        "\"Our intake survey identifies financial stressors so we can prioritize what matters most to each client.\"",
        "\"We track on-time bill payment rates—ours is 99.8% over the past year.\""
      ]
    }
  },
  "medical-transport": {
    ssaRelationships: {
      tips: [
        "Connect with SSAs whose caseloads include individuals needing regular medical appointments",
        "Emphasize your on-time performance record and wheelchair accessibility",
        "Share your driver training and safety protocols",
        "Offer flexible scheduling for dialysis and recurring appointments"
      ],
      examples: [
        "\"We specialize in wheelchair-accessible NEMT with a 98% on-time arrival rate. Our drivers are trained in passenger assistance.\"",
        "\"We serve dialysis patients 3x weekly—consistent, reliable drivers who know each passenger's needs.\"",
        "\"Our fleet includes 2 wheelchair-accessible vans with lifts and tie-downs.\""
      ],
      pitfalls: [
        {
          mistake: "Overpromising on pickup times you can't consistently meet",
          consequence: "Passengers miss appointments; MCOs terminate contracts",
          solution: "Build realistic schedules with buffer time; communicate proactively about any delays"
        },
        {
          mistake: "Not training drivers on passenger assistance techniques",
          consequence: "Safety incidents and liability; passengers request other providers",
          solution: "Require all drivers to complete passenger assistance certification"
        }
      ],
      scenarios: [
        {
          situation: "An SSA asks about your capacity for recurring dialysis transport.",
          response: "\"We have dedicated vehicles for recurring medical transport. For dialysis patients, we assign consistent drivers who learn each passenger's preferences and needs. I can provide references from current dialysis centers we serve.\"",
          outcome: "The SSA refers multiple dialysis patients, creating stable recurring revenue."
        }
      ]
    },
    countyBoards: {
      tips: [
        "Register as a transportation provider with County Board programs",
        "Build relationships with day program administrators",
        "Offer competitive rates for County Board-funded transport",
        "Attend County Board provider meetings focused on transportation"
      ],
      examples: [
        "\"We'd like to be on your approved transportation provider list for Waiver-funded trips.\"",
        "\"Our rates are competitive for recurring day program transport—let me share our pricing structure.\""
      ]
    },
    referralNetworks: {
      tips: [
        "Build relationships with MCO transportation coordinators",
        "Connect with dialysis centers and specialty clinics",
        "Network with hospital discharge planners for post-discharge transport",
        "Partner with adult day programs needing daily transport"
      ],
      examples: [
        "\"We're seeking recurring contracts with dialysis centers—may I meet with your transport coordinator?\"",
        "\"We specialize in medical appointment transport and can accommodate wheelchairs, stretchers, and oxygen.\""
      ]
    },
    openHouse: {
      applicable: false,
      alternativeTitle: "Fleet Demonstrations",
      tips: [
        "Host 'Meet the Fleet' events at partner locations instead of traditional open houses",
        "Demonstrate vehicle accessibility features at health fairs",
        "Partner with dialysis centers for on-site meet-and-greets",
        "Showcase vehicles at County Board provider events"
      ],
      examples: [
        "\"We brought a wheelchair-accessible van to the County Board provider fair—SSAs could see our lift system in action.\"",
        "\"We partnered with a dialysis center to let patients meet their drivers and see our vehicles.\""
      ],
      scenarios: [
        {
          situation: "You want to build visibility but a facility open house doesn't apply to transportation.",
          response: "Arrange a 'Meet the Fleet' demonstration at a County Board provider fair or adult day program. Let attendees see vehicle accessibility features, meet drivers, and ask questions.",
          outcome: "Decision-makers see your quality firsthand; referrals increase from those who attended."
        }
      ]
    },
    surveys: {
      tips: [
        "Survey passengers on punctuality and driver professionalism",
        "Track on-time performance metrics for reporting",
        "Gather feedback on vehicle cleanliness and comfort",
        "Survey MCO coordinators on satisfaction with your service"
      ],
      examples: [
        "\"Our post-trip surveys ask passengers to rate punctuality and driver courtesy—we average 4.8/5.\"",
        "\"We share monthly on-time performance reports with MCOs to demonstrate reliability.\""
      ]
    }
  },
  "home-health": {
    ssaRelationships: {
      tips: [
        "Connect with SSAs managing individuals with skilled nursing needs",
        "Emphasize your clinical competencies and response times",
        "Share your quality metrics and patient outcomes",
        "Offer clinical consultations on complex cases"
      ],
      examples: [
        "\"Our RNs and LPNs specialize in DD population care. We can respond to new referrals within 24 hours.\"",
        "\"We track wound healing rates, medication error rates, and patient satisfaction—let me share our outcomes.\"",
        "\"For complex cases, I'm happy to do a pre-admission assessment to ensure appropriate care planning.\""
      ],
      pitfalls: [
        {
          mistake: "Not understanding DD-specific care needs",
          consequence: "Care plans don't address behavioral or communication challenges",
          solution: "Train all clinical staff on DD population needs; develop DD-specific assessment tools"
        },
        {
          mistake: "Treating home health visits as purely medical without person-centered approach",
          consequence: "Families feel staff don't value the individual as a whole person",
          solution: "Integrate person-centered principles into clinical care; train staff on dignity and respect"
        }
      ],
      scenarios: [
        {
          situation: "An SSA asks if your agency can handle individuals with both medical and behavioral needs.",
          response: "\"Yes, our RNs receive specialized training in behavioral de-escalation alongside clinical skills. We coordinate with behavioral support teams to ensure comprehensive care.\"",
          outcome: "The SSA refers complex individuals others declined, positioning you as the go-to for challenging cases."
        }
      ]
    },
    countyBoards: {
      tips: [
        "Register as a home health provider with County Board health coordinators",
        "Build relationships with County Board nursing staff",
        "Offer in-service training on medical topics for DD staff",
        "Attend health-focused County Board committee meetings"
      ],
      examples: [
        "\"We'd like to be on your approved home health provider list for Waiver-funded nursing services.\"",
        "\"I can provide training on medication administration and G-tube care for your DSP staff.\""
      ]
    },
    referralNetworks: {
      tips: [
        "Build relationships with MCO care coordinators and case managers",
        "Connect with hospital discharge planners for step-down care",
        "Network with physician offices serving DD population",
        "Partner with skilled nursing facilities for transitions"
      ],
      examples: [
        "\"We specialize in post-hospital care for individuals returning to community settings.\"",
        "\"Our nursing staff can provide in-home IV therapy, wound care, and skilled assessments.\""
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host an office open house highlighting your clinical capabilities",
        "Invite MCO care coordinators and hospital discharge planners",
        "Showcase your clinical training room and competency verification",
        "Have clinical staff available to discuss their expertise"
      ],
      examples: [
        "\"Our open house featured our RN supervisors presenting case studies—MCO coordinators saw our clinical depth.\"",
        "\"We demonstrated our wound care techniques and telehealth capabilities at the open house.\""
      ]
    },
    surveys: {
      tips: [
        "Survey families on communication quality and nurse consistency",
        "Track clinical outcomes (wound healing, infection rates, etc.)",
        "Measure patient and family satisfaction with care quality",
        "Survey referring physicians on satisfaction with your services"
      ],
      examples: [
        "\"Our pre-service survey asks families about their clinical priorities and communication preferences.\"",
        "\"We track clinical outcomes and share reports with referring physicians quarterly.\""
      ]
    }
  },
  "youth-housing": {
    ssaRelationships: {
      tips: [
        "Build relationships with PCSA caseworkers 12+ months before opening",
        "Emphasize your trauma-informed care approach and therapeutic programming",
        "Share your staff training credentials and supervision structure",
        "Offer PCSA staff tours and program overviews"
      ],
      examples: [
        "\"We're a trauma-informed QRTP opening next quarter. Our clinical director has 15 years of experience with foster youth.\"",
        "\"Our staff complete 40 hours of trauma-informed care training before working with youth.\"",
        "\"We'd love to host your team for a facility tour and program overview.\""
      ],
      pitfalls: [
        {
          mistake: "Waiting until you have capacity to build PCSA relationships",
          consequence: "PCSAs don't know you exist when placement needs arise",
          solution: "Start building relationships 12+ months before opening; attend PCSA meetings and trainings now"
        },
        {
          mistake: "Not understanding PCSA placement criteria and documentation requirements",
          consequence: "Referrals are declined or placements fail due to paperwork issues",
          solution: "Request PCSA placement manual; attend placement coordinator meetings to understand requirements"
        }
      ],
      scenarios: [
        {
          situation: "A PCSA caseworker asks about your approach to youth who have experienced multiple placement disruptions.",
          response: "\"Placement stability is our priority. We use slow transitions, consistent staff assignments, and intensive initial support. Our average length of stay is 18 months with a 90% successful transition rate.\"",
          outcome: "The caseworker trusts you with their most challenging placements, building a reputation for success."
        }
      ]
    },
    countyBoards: {
      tips: [
        "Build relationships with County juvenile court systems",
        "Connect with children's mental health providers",
        "Network with school district transition coordinators",
        "Attend child welfare conferences and trainings"
      ],
      examples: [
        "\"We work closely with juvenile courts on diversion programming and step-down placements.\"",
        "\"Our therapeutic programming includes on-site tutoring and educational support.\""
      ]
    },
    referralNetworks: {
      tips: [
        "Connect with PCSA placement supervisors across multiple counties",
        "Build relationships with children's hospitals and psychiatric units",
        "Network with foster care agencies for step-up referrals",
        "Partner with mental health providers for wrap-around services"
      ],
      examples: [
        "\"We accept step-up referrals from foster care when youth need more structured support.\"",
        "\"We coordinate with children's psychiatric units for discharge planning.\""
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host open houses for PCSA staff and juvenile court personnel",
        "Showcase therapeutic programming and living spaces",
        "Have clinical staff present on your treatment approach",
        "Include current success stories (with appropriate consent)"
      ],
      examples: [
        "\"Our open house for PCSA caseworkers included presentations by our clinical team and tours of our therapeutic spaces.\"",
        "\"We invited juvenile court judges to see our programming—three counties now prioritize our placements.\""
      ],
      scenarios: [
        {
          situation: "You're opening a new QRTP and need to build visibility quickly.",
          response: "Host a 'Meet the Team' open house specifically for PCSA caseworkers and placement supervisors. Present your treatment model, tour the facility, and have clinical staff share their approach.",
          outcome: "PCSA staff see your facility and team firsthand; referrals begin before you're fully operational."
        }
      ]
    },
    surveys: {
      tips: [
        "Survey youth on goals and preferences during intake",
        "Track placement stability and discharge outcomes",
        "Measure PCSA satisfaction with communication and collaboration",
        "Survey families (when involved) on engagement quality"
      ],
      examples: [
        "\"Our intake survey asks youth what 'feeling safe' looks like for them—we use this to personalize their care.\"",
        "\"We track successful discharge rates and maintain relationships with youth post-transition.\""
      ]
    }
  },
  "group-home": {
    ssaRelationships: {
      tips: [
        "Introduce yourself to SSAs managing residential caseloads",
        "Highlight your home's unique features: accessibility, location, programming",
        "Offer facility tours during active programming hours",
        "Share your staff ratios and training credentials"
      ],
      examples: [
        "\"Our 8-bed group home features a fully accessible bathroom, sensory room, and community garden.\"",
        "\"We maintain 24/7 awake staff with a 1:4 ratio during active hours.\"",
        "\"I'd love to give you a tour—our residents enjoy showing visitors their home.\""
      ],
      pitfalls: [
        {
          mistake: "Not preparing residents for SSA visits",
          consequence: "Visits feel chaotic; SSAs question your organization",
          solution: "Brief residents before visits; let them participate in tours if comfortable"
        },
        {
          mistake: "Focusing only on the building, not the programming",
          consequence: "SSAs see a nice facility but don't understand your care approach",
          solution: "Share your philosophy, activity schedule, and person-centered practices during tours"
        }
      ],
      scenarios: [
        {
          situation: "An SSA visits your group home and notices a resident having a behavioral episode.",
          response: "Calmly explain your approach: \"This is John's way of communicating frustration. Watch how our staff uses his de-escalation protocol—within a few minutes, he'll be calm and we can discuss what triggered this.\"",
          outcome: "The SSA sees your competence in action, increasing confidence in your ability to handle complex residents."
        }
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host an open house to showcase your home environment",
        "Let current residents participate if they're comfortable",
        "Showcase daily programming and community integration activities",
        "Invite SSAs, families, and community partners"
      ],
      examples: [
        "\"Our open house featured residents giving tours—families loved seeing how proud residents are of their home.\"",
        "\"We served dinner during our open house so visitors could experience our mealtime routine.\""
      ]
    },
    surveys: {
      tips: [
        "Survey residents on satisfaction with their living environment",
        "Gather family input on communication and care quality",
        "Track ISP goal progress as a measurable outcome",
        "Survey SSAs on their experience working with your home"
      ],
      examples: [
        "\"Our resident satisfaction survey uses picture-based questions so everyone can participate.\"",
        "\"We compare pre-admission goals to annual outcomes—average goal achievement is 85%.\""
      ]
    }
  },
  "icf": {
    ssaRelationships: {
      tips: [
        "Connect with hospital discharge planners for individuals needing ICF-level care",
        "Build relationships with County Boards seeking specialized placements",
        "Emphasize your clinical capabilities and active treatment programming",
        "Network with nursing facilities for appropriate transitions"
      ],
      examples: [
        "\"Our ICF has 24/7 nursing coverage with dedicated day and evening RN supervisors.\"",
        "\"We specialize in active treatment for individuals with complex medical and behavioral needs.\"",
        "\"We work closely with local hospitals on discharge planning for individuals requiring our level of care.\""
      ],
      pitfalls: [
        {
          mistake: "Not marketing your active treatment programming distinctiveness",
          consequence: "You're seen as 'just another nursing home' rather than a specialized DD facility",
          solution: "Highlight how active treatment differs from standard long-term care; share outcome data"
        }
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host tours highlighting your clinical capabilities and active treatment",
        "Invite hospital discharge planners and County Board coordinators",
        "Showcase your therapy programs and medical equipment",
        "Have your clinical team present on your treatment approach"
      ],
      examples: [
        "\"Our open house included a presentation by our medical director on our active treatment model.\"",
        "\"Hospital discharge planners toured our therapy gym and met our PT/OT team.\""
      ]
    }
  },
  "shared-living": {
    ssaRelationships: {
      tips: [
        "Connect with SSAs seeking family-based placements",
        "Highlight the home-like environment and individualized attention",
        "Share success stories of current shared living arrangements",
        "Emphasize the stability and consistency of family placements"
      ],
      examples: [
        "\"Our shared living providers offer true family inclusion—John has been with the Smith family for 8 years.\"",
        "\"We match individuals with providers based on interests, lifestyle, and compatibility.\"",
        "\"Shared living offers more individualized attention than group settings.\""
      ],
      pitfalls: [
        {
          mistake: "Not thoroughly vetting and matching shared living providers",
          consequence: "Placements fail; individuals experience disruption",
          solution: "Develop comprehensive matching protocols; monitor placements closely in first 90 days"
        }
      ]
    },
    openHouse: {
      applicable: true,
      alternativeTitle: "Meet & Greet Events",
      tips: [
        "Host 'Meet the Providers' events where families can meet shared living hosts",
        "Share success stories of long-term shared living arrangements",
        "Let current shared living participants and hosts speak to their experience",
        "Highlight the family-centered, home-like environment"
      ],
      examples: [
        "\"Our 'Meet the Providers' event let families meet our shared living hosts informally.\"",
        "\"A shared living host and participant spoke together about their 10-year relationship.\""
      ]
    }
  },
  "independent": {
    ssaRelationships: {
      tips: [
        "Build personal relationships with SSAs in your service area",
        "Emphasize your flexibility and consistent, dedicated support",
        "Highlight your availability for hard-to-fill schedules",
        "Network with other independents for coverage and referrals"
      ],
      examples: [
        "\"As an independent provider, I offer consistent, one-on-one support—I'm the same face every visit.\"",
        "\"I'm available evenings and weekends when agencies often can't staff.\"",
        "\"I specialize in community integration and employment support.\""
      ],
      pitfalls: [
        {
          mistake: "Trying to serve too large a geographic area",
          consequence: "You can't maintain reliability; families seek other providers",
          solution: "Focus on a tight geographic area where you can be consistently on time"
        },
        {
          mistake: "Not having backup arrangements for emergencies",
          consequence: "Individuals go without services when you're sick or have emergencies",
          solution: "Network with other independents for mutual backup coverage"
        }
      ]
    },
    openHouse: {
      applicable: false,
      alternativeTitle: "Community Meet & Greets",
      tips: [
        "Host informal meet-and-greet events in community spaces",
        "Attend family support group meetings to introduce yourself",
        "Partner with local libraries or community centers for visibility",
        "Offer 'get to know you' coffee meetings with interested families"
      ],
      examples: [
        "\"I hosted a coffee meet-and-greet at the library—three families attended and two became clients.\"",
        "\"I introduced myself at the Family Support Group meeting and shared my availability.\""
      ]
    }
  },
  "agency-nonmed": {
    ssaRelationships: {
      tips: [
        "Build relationships with SSAs across multiple caseloads",
        "Register on all County Board provider directories",
        "Attend MCO provider meetings and trainings",
        "Develop specialty areas to differentiate from competitors"
      ],
      examples: [
        "\"We serve Franklin, Delaware, and Licking counties with HPC, Respite, and Adult Day Support.\"",
        "\"Our agency specializes in individuals with autism—all staff complete 20 hours of autism-specific training.\"",
        "\"We're available 7 days a week including holidays.\""
      ],
      pitfalls: [
        {
          mistake: "Being a 'generic' agency without specialization",
          consequence: "SSAs don't think of you for any specific population or service",
          solution: "Develop 2-3 specialty areas and market them consistently"
        },
        {
          mistake: "Not tracking which referral sources produce the best clients",
          consequence: "You waste time on low-yield relationships",
          solution: "Track referral source, conversion rate, and retention by source"
        }
      ]
    },
    openHouse: {
      applicable: true,
      tips: [
        "Host an office open house for SSAs and community partners",
        "Showcase your training room and staff development programs",
        "Have direct support staff share their experience working at your agency",
        "Present your quality metrics and outcomes data"
      ],
      examples: [
        "\"Our open house featured DSPs sharing their favorite success stories with attendees.\"",
        "\"We presented our staff retention rates and training investments at the open house.\""
      ]
    }
  },
  "vocational-hab": {
    ssaRelationships: {
      tips: [
        "Connect with SSAs managing transition-age youth (18-22)",
        "Share your employment placement rates and success stories",
        "Offer to present at ISP meetings about vocational services",
        "Ask which individuals have employment goals but lack vocational providers"
      ],
      examples: [
        "\"We specialize in community-based job coaching with an 85% placement rate. I'd love to discuss individuals on your caseload with employment goals.\"",
        "\"Our job coaches provide 1:1 support at community job sites. We currently have openings for 5 more participants.\""
      ],
      pitfalls: [
        { mistake: "Promising employment outcomes you can't deliver", consequence: "SSAs stop referring when placement rates don't match promises", solution: "Be honest about your placement rates and the time required for job readiness" }
      ],
      scenarios: [
        { situation: "SSA has 3 transition-age youth aging out of school programs", response: "Offer vocational assessments and employer site tours for the youth and families", outcome: "All 3 enrolled after seeing job site options firsthand" }
      ]
    },
    countyBoards: {
      tips: ["Attend Employment First initiative meetings", "Partner on transition fairs at local schools", "Share outcomes data quarterly"],
      examples: ["\"We'd like to partner on the county's Employment First initiative and share our outcomes data.\""],
      pitfalls: [{ mistake: "Not tracking competitive employment outcomes", consequence: "County Board can't justify referrals without data", solution: "Track and report competitive integrated employment rates monthly" }]
    },
    referralNetworks: {
      tips: ["Build relationships with OOD vocational rehabilitation counselors", "Connect with school transition coordinators", "Partner with other providers who don't offer vocational services"],
      examples: ["\"We partner with residential providers to add vocational services for their individuals.\""],
      pitfalls: [{ mistake: "Only relying on one referral source", consequence: "Revenue drops if that source dries up", solution: "Diversify across SSAs, schools, OOD, and other providers" }]
    },
    openHouse: {
      applicable: true,
      alternativeTitle: "Employer Partner Showcase",
      tips: ["Host an employer partner showcase for SSAs and families", "Have current participants share their employment stories", "Tour active community job sites", "Invite school transition teams to see job coaching in action"],
      examples: [
        "\"Our showcase featured 5 employer partners explaining how supported employment works at their businesses.\"",
        "\"We organized a 'Day on the Job' event where families could shadow their loved ones at work sites.\""
      ],
      scenarios: [
        {
          situation: "You want to demonstrate your program's impact to SSAs and families who haven't visited a job site.",
          response: "Host a quarterly 'Employment Showcase' where employer partners, current participants, and their families share stories. Include a video montage of participants at work.",
          outcome: "SSAs refer more individuals after seeing real employment success. Families shift from skepticism to advocacy for vocational services."
        }
      ]
    },
    surveys: {
      tips: [
        "Survey participants on job preferences, work environment comfort, and transportation needs during discovery",
        "Track competitive integrated employment placement rates monthly",
        "Measure employer satisfaction with job coaching support",
        "Survey families on perceived quality of life changes after employment"
      ],
      examples: [
        "\"Our intake discovery survey identifies preferred industries, schedule flexibility, and sensory environment tolerances—leading to better job matches.\"",
        "\"We survey employer partners quarterly—our satisfaction rate is 92%, which we share with SSAs.\""
      ]
    }
  }
};

// Helper function to get provider-specific data with fallback to generic
export function getProviderClientData(
  providerId: ProviderTypeId | null,
  section: keyof ProviderStrategyOverrides
): ProviderStrategyOverrides[keyof ProviderStrategyOverrides] | undefined {
  if (!providerId) return undefined;
  return PROVIDER_CLIENT_ACQUISITION_DATA[providerId]?.[section];
}

// Check if open house is applicable for provider type
export function isOpenHouseApplicable(providerId: ProviderTypeId | null): boolean {
  if (!providerId) return true;
  const data = PROVIDER_CLIENT_ACQUISITION_DATA[providerId]?.openHouse;
  return data?.applicable !== false;
}

// Get alternative title for non-applicable open house
export function getOpenHouseAlternativeTitle(providerId: ProviderTypeId | null): string | undefined {
  if (!providerId) return undefined;
  return PROVIDER_CLIENT_ACQUISITION_DATA[providerId]?.openHouse?.alternativeTitle;
}
