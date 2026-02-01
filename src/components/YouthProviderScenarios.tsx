import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  User,
  Home,
  DollarSign,
  FileText,
  Calendar,
  Users,
  Building,
  TrendingUp,
  Lightbulb,
  Target,
  Award,
  Clock,
  Heart,
  Briefcase,
  FileDown
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { YouthScenarioPDFExport } from "./YouthScenarioPDFExport";

interface Scenario {
  id: string;
  name: string;
  type: "service-provider" | "landlord";
  icon: typeof User;
  tagline: string;
  description: string;
  youthServed: number;
  monthlyRevenue: string;
  program: string;
  application: {
    organizationName: string;
    ein: string;
    address: string;
    contactPerson: string;
    email: string;
    phone: string;
    yearsExperience: number;
    certifications: string[];
    staffCount: number;
    capacitySlots: number;
    housingType: string;
    fundingSources: string[];
  };
  timeline: { month: string; milestone: string; status: "completed" | "current" | "upcoming" }[];
  financials: {
    startup: string;
    monthlyExpenses: string;
    monthlyIncome: string;
    netProfit: string;
    breakeven: string;
  };
  tips: string[];
  growthPlan: string[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "bridges-provider",
    name: "Sunrise Transitions LLC",
    type: "service-provider",
    icon: Building,
    tagline: "Full-Service Bridges Provider",
    description: "Maria started a small agency serving 6 youth in the Bridges program after 10 years in child welfare. She provides case management, life skills training, and housing coordination.",
    youthServed: 6,
    monthlyRevenue: "$12,600",
    program: "Bridges Program",
    application: {
      organizationName: "Sunrise Transitions LLC",
      ein: "84-3921547",
      address: "1234 Community Way, Columbus, OH 43215",
      contactPerson: "Maria Rodriguez",
      email: "maria@sunrisetransitions.org",
      phone: "(614) 555-0142",
      yearsExperience: 10,
      certifications: [
        "Trauma-Informed Care (TIC) Certified",
        "Adolescent Brain Development Training",
        "CPR/First Aid Certified",
        "Mandated Reporter Trained",
        "Crisis Intervention Certified"
      ],
      staffCount: 3,
      capacitySlots: 8,
      housingType: "Scattered-site apartments",
      fundingSources: ["Bridges Program", "ILOH", "County PCSA Emergency Funds"]
    },
    timeline: [
      { month: "Month 1-2", milestone: "Completed PCSA application and background checks", status: "completed" },
      { month: "Month 3", milestone: "Secured 3 apartment partnerships with landlords", status: "completed" },
      { month: "Month 4", milestone: "Hired case manager and life skills coach", status: "completed" },
      { month: "Month 5", milestone: "Received first 2 youth referrals", status: "completed" },
      { month: "Month 6", milestone: "Expanded to 6 youth, broke even financially", status: "completed" },
      { month: "Month 12", milestone: "Target: 8 youth, add second case manager", status: "current" },
      { month: "Year 2", milestone: "Expand to neighboring county", status: "upcoming" }
    ],
    financials: {
      startup: "$35,000",
      monthlyExpenses: "$9,800",
      monthlyIncome: "$12,600",
      netProfit: "$2,800/month",
      breakeven: "Month 6"
    },
    tips: [
      "Build relationships with PCSA case workers—they control referrals",
      "Start with 2-3 youth to learn the program before scaling",
      "Create a 24/7 on-call rotation early—youth need crisis support",
      "Track every outcome—employment, education, housing stability",
      "Partner with existing agencies for wraparound services"
    ],
    growthPlan: [
      "Add ILOH services to diversify revenue",
      "Hire dedicated housing coordinator",
      "Develop alumni mentorship program",
      "Apply for Ohio Housing Trust Fund grant",
      "Expand to Franklin and Delaware counties"
    ]
  },
  {
    id: "landlord-partner",
    name: "Keystone Properties",
    type: "landlord",
    icon: Home,
    tagline: "Youth Housing Landlord Partner",
    description: "James owns 4 rental properties and dedicates 2 units to youth aging out of foster care. He partners with local agencies who provide case management while he provides stable housing.",
    youthServed: 4,
    monthlyRevenue: "$5,200",
    program: "Bridges Program (Landlord Partner)",
    application: {
      organizationName: "Keystone Properties LLC",
      ein: "83-2847561",
      address: "567 Oak Street, Dayton, OH 45402",
      contactPerson: "James Washington",
      email: "james@keystoneprops.com",
      phone: "(937) 555-0198",
      yearsExperience: 15,
      certifications: [
        "Fair Housing Certified",
        "Trauma-Informed Landlord Training",
        "Youth Development Basics"
      ],
      staffCount: 1,
      capacitySlots: 4,
      housingType: "Dedicated 2-bedroom units",
      fundingSources: ["Bridges Housing Subsidy", "Housing Trust Fund"]
    },
    timeline: [
      { month: "Month 1", milestone: "Completed landlord partner application with county PCSA", status: "completed" },
      { month: "Month 2", milestone: "Property inspection and youth-friendly modifications", status: "completed" },
      { month: "Month 3", milestone: "Signed MOU with Sunrise Transitions (case management partner)", status: "completed" },
      { month: "Month 4", milestone: "Placed first 2 youth in Unit A", status: "completed" },
      { month: "Month 6", milestone: "Placed 2 additional youth in Unit B", status: "completed" },
      { month: "Month 12", milestone: "100% occupancy maintained, zero evictions", status: "current" },
      { month: "Year 2", milestone: "Convert 2 additional units to youth housing", status: "upcoming" }
    ],
    financials: {
      startup: "$8,000",
      monthlyExpenses: "$2,400",
      monthlyIncome: "$5,200",
      netProfit: "$2,800/month",
      breakeven: "Month 2"
    },
    tips: [
      "Partner with an experienced case management agency—don't do it alone",
      "Youth-proof units: durable flooring, lockable storage, minimal damage risk",
      "Accept housing subsidy payments directly—more reliable than youth paying",
      "Build rapport with youth—consistent landlord presence reduces issues",
      "Keep units in youth-accessible locations near public transit"
    ],
    growthPlan: [
      "Convert 2 additional properties to youth housing",
      "Partner with second case management agency",
      "Apply for OHFA landlord incentive program",
      "Create roommate-matching system for shared units",
      "Develop move-out transition program"
    ]
  },
  {
    id: "dd-youth-provider",
    name: "Horizon DD Youth Services",
    type: "service-provider",
    icon: Heart,
    tagline: "DD + Youth Transition Specialist",
    description: "Angela combines DODD waiver services with youth housing to serve transition-age youth with developmental disabilities aging out of foster care—a highly underserved population.",
    youthServed: 4,
    monthlyRevenue: "$18,400",
    program: "PASSPORT + Bridges Combination",
    application: {
      organizationName: "Horizon DD Youth Services Inc",
      ein: "85-4928173",
      address: "890 Maple Avenue, Toledo, OH 43604",
      contactPerson: "Angela Chen",
      email: "angela@horizonddyouth.org",
      phone: "(419) 555-0234",
      yearsExperience: 8,
      certifications: [
        "DODD Provider Certified",
        "Trauma-Informed Care (TIC) Certified",
        "Person-Centered Planning Facilitator",
        "Positive Behavior Support Trained",
        "Crisis Prevention Institute (CPI)",
        "Medication Administration Certified"
      ],
      staffCount: 5,
      capacitySlots: 6,
      housingType: "Licensed group home + scattered-site apartments",
      fundingSources: ["PASSPORT Waiver", "IO Waiver", "Bridges Program", "County Board of DD"]
    },
    timeline: [
      { month: "Month 1-3", milestone: "Obtained DODD provider certification", status: "completed" },
      { month: "Month 4", milestone: "Completed Bridges provider application", status: "completed" },
      { month: "Month 5", milestone: "Hired DSPs with dual training (DD + youth)", status: "completed" },
      { month: "Month 6", milestone: "Licensed first 3-bed group home", status: "completed" },
      { month: "Month 8", milestone: "Received first dual-eligible youth referral", status: "completed" },
      { month: "Month 12", milestone: "Serving 4 youth, $18K/month revenue", status: "current" },
      { month: "Year 2", milestone: "Add second group home, 6 total youth", status: "upcoming" }
    ],
    financials: {
      startup: "$85,000",
      monthlyExpenses: "$14,200",
      monthlyIncome: "$18,400",
      netProfit: "$4,200/month",
      breakeven: "Month 10"
    },
    tips: [
      "DD + foster care youth are the most underserved—huge demand, few providers",
      "Cross-train all staff on both DD services AND youth development",
      "Coordinate closely with County Board of DD AND PCSA—two systems, one youth",
      "Build transition plans early—youth need to know what happens at 21",
      "Document everything—dual funding requires dual accountability"
    ],
    growthPlan: [
      "Add IO Waiver services for higher-need youth",
      "Partner with local high schools for transition services",
      "Develop employment program for DD youth",
      "Apply for Level One Waiver certification",
      "Create alumni support network"
    ]
  }
];

const GENERAL_TIPS = {
  organize: [
    "Create a dedicated business entity (LLC or nonprofit) before applying",
    "Set up a business bank account and bookkeeping system from day one",
    "Use case management software to track youth progress and outcomes",
    "Develop standardized intake, assessment, and discharge procedures",
    "Build a policy manual covering crisis response, reporting, and documentation"
  ],
  fund: [
    "Start with Bridges—lower barrier and faster approval than other programs",
    "Layer funding sources: Bridges + ILOH + Emergency Funds for higher revenue",
    "Apply for Ohio Housing Trust Fund grants for capital expenses",
    "Explore Medicaid reimbursement for eligible mental health services",
    "Build 3-6 month operating reserve before serving first youth"
  ],
  operate: [
    "Hire staff with lived experience—youth connect better with relatable mentors",
    "Maintain 24/7 on-call coverage—crises don't follow business hours",
    "Schedule weekly check-ins with each youth, monthly team reviews",
    "Partner with community resources: food banks, clothing closets, job training",
    "Celebrate small wins—youth need encouragement and positive reinforcement"
  ],
  grow: [
    "Track and report outcomes to funders—data drives expansion funding",
    "Build referral relationships with multiple PCSA offices and County Boards",
    "Add complementary services: financial literacy, career coaching, alumni support",
    "Mentor new providers—collaborative relationships benefit everyone",
    "Advocate for policy changes that improve youth outcomes statewide"
  ]
};

export function YouthProviderScenarios() {
  const [selectedScenario, setSelectedScenario] = useState<string>(SCENARIOS[0].id);
  const currentScenario = SCENARIOS.find(s => s.id === selectedScenario) || SCENARIOS[0];

  return (
    <div className="space-y-8">
      {/* Scenario Selector */}
      <div className="grid md:grid-cols-3 gap-4">
        {SCENARIOS.map((scenario) => (
          <Card 
            key={scenario.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedScenario === scenario.id 
                ? "border-primary shadow-lg ring-2 ring-primary/20" 
                : "hover:border-primary/50"
            }`}
            onClick={() => setSelectedScenario(scenario.id)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  scenario.type === "service-provider" 
                    ? "bg-primary/10" 
                    : scenario.type === "landlord" 
                    ? "bg-amber-500/10" 
                    : "bg-heart/10"
                }`}>
                  <scenario.icon className={`h-5 w-5 ${
                    scenario.type === "service-provider" 
                      ? "text-primary" 
                      : scenario.type === "landlord" 
                      ? "text-amber-600" 
                      : "text-heart"
                  }`} />
                </div>
                <div>
                  <CardTitle className="text-base">{scenario.name}</CardTitle>
                  <Badge variant="secondary" className="text-xs mt-1">
                    {scenario.type === "service-provider" ? "Service Provider" : scenario.type === "landlord" ? "Landlord Partner" : "DD + Youth"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">{scenario.tagline}</p>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{scenario.youthServed} youth</span>
                <span className="font-semibold text-[hsl(var(--traffic-green))]">{scenario.monthlyRevenue}/mo</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Scenario Details */}
      <Card className="border-primary/20">
        <CardHeader className="bg-primary/5">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <Badge className="mb-2">{currentScenario.program}</Badge>
              <CardTitle className="text-xl">{currentScenario.name}</CardTitle>
              <CardDescription className="mt-2">{currentScenario.description}</CardDescription>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Monthly Revenue</div>
                <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">{currentScenario.monthlyRevenue}</div>
              </div>
              <YouthScenarioPDFExport scenario={currentScenario} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs defaultValue="application" className="space-y-6">
            <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-4">
              <TabsTrigger value="application" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Application</TabsTrigger>
              <TabsTrigger value="timeline" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Timeline</TabsTrigger>
              <TabsTrigger value="financials" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Financials</TabsTrigger>
              <TabsTrigger value="growth" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Tips</TabsTrigger>
            </TabsList>

            {/* Application Tab */}
            <TabsContent value="application" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Organization Details
                  </h4>
                  <div className="space-y-3 text-sm">
                    {[
                      { label: "Organization Name", value: currentScenario.application.organizationName },
                      { label: "EIN", value: currentScenario.application.ein },
                      { label: "Address", value: currentScenario.application.address },
                      { label: "Contact Person", value: currentScenario.application.contactPerson },
                      { label: "Email", value: currentScenario.application.email },
                      { label: "Phone", value: currentScenario.application.phone }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between p-2 rounded bg-muted/50">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Capacity & Experience
                  </h4>
                  <div className="space-y-3 text-sm">
                    {[
                      { label: "Years Experience", value: `${currentScenario.application.yearsExperience} years` },
                      { label: "Staff Count", value: currentScenario.application.staffCount },
                      { label: "Capacity Slots", value: `${currentScenario.application.capacitySlots} youth` },
                      { label: "Housing Type", value: currentScenario.application.housingType }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between p-2 rounded bg-muted/50">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>

                  <h4 className="font-semibold flex items-center gap-2 mt-4">
                    <Award className="h-4 w-4 text-primary" />
                    Certifications
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {currentScenario.application.certifications.map((cert, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        <CheckCircle2 className="h-3 w-3 mr-1 text-[hsl(var(--traffic-green))]" />
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <h4 className="font-semibold flex items-center gap-2 text-amber-700 mb-2">
                  <DollarSign className="h-4 w-4" />
                  Funding Sources
                </h4>
                <div className="flex flex-wrap gap-2">
                  {currentScenario.application.fundingSources.map((source, i) => (
                    <Badge key={i} className="bg-amber-500/20 text-amber-700 border-amber-500/30">
                      {source}
                    </Badge>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Timeline Tab */}
            <TabsContent value="timeline" className="space-y-4">
              <div className="space-y-4">
                {currentScenario.timeline.map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        item.status === "completed" 
                          ? "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))]"
                          : item.status === "current"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {item.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : item.status === "current" ? (
                          <Clock className="h-5 w-5" />
                        ) : (
                          <Target className="h-5 w-5" />
                        )}
                      </div>
                      {i < currentScenario.timeline.length - 1 && (
                        <div className={`w-0.5 h-8 ml-5 mt-1 ${
                          item.status === "completed" ? "bg-[hsl(var(--traffic-green))]/40" : "bg-muted"
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{item.month}</span>
                        <Badge variant={
                          item.status === "completed" ? "default" : 
                          item.status === "current" ? "secondary" : "outline"
                        } className="text-xs">
                          {item.status === "completed" ? "Done" : item.status === "current" ? "In Progress" : "Planned"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{item.milestone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Financials Tab */}
            <TabsContent value="financials" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Startup Cost", value: currentScenario.financials.startup, icon: Briefcase },
                  { label: "Monthly Expenses", value: currentScenario.financials.monthlyExpenses, icon: DollarSign, color: "text-destructive" },
                  { label: "Monthly Income", value: currentScenario.financials.monthlyIncome, icon: TrendingUp, color: "text-[hsl(var(--traffic-green))]" },
                  { label: "Net Profit", value: currentScenario.financials.netProfit, icon: Award, color: "text-primary" },
                  { label: "Breakeven", value: currentScenario.financials.breakeven, icon: Target }
                ].map((item, i) => (
                  <Card key={i}>
                    <CardContent className="pt-4 text-center">
                      <item.icon className={`h-6 w-6 mx-auto mb-2 ${item.color || "text-muted-foreground"}`} />
                      <div className={`text-lg font-bold ${item.color || ""}`}>{item.value}</div>
                      <div className="text-xs text-muted-foreground">{item.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <h4 className="font-semibold mb-3">Revenue Breakdown</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Youth Capacity Filled</span>
                        <span>{currentScenario.youthServed}/{currentScenario.application.capacitySlots}</span>
                      </div>
                      <Progress value={(currentScenario.youthServed / currentScenario.application.capacitySlots) * 100} className="h-2" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Currently serving {currentScenario.youthServed} of {currentScenario.application.capacitySlots} capacity slots 
                      ({Math.round((currentScenario.youthServed / currentScenario.application.capacitySlots) * 100)}% occupancy).
                      At full capacity, monthly revenue could reach ${
                        (parseInt(currentScenario.monthlyRevenue.replace(/[^0-9]/g, '')) * 
                        (currentScenario.application.capacitySlots / currentScenario.youthServed)).toLocaleString()
                      }/month.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tips & Growth Tab */}
            <TabsContent value="growth" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      Tips from {currentScenario.name.split(' ')[0]}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {currentScenario.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      Growth Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {currentScenario.growthPlan.map((plan, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{plan}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* General Tips Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            Complete Guide: Organize, Fund, Operate & Grow
          </CardTitle>
          <CardDescription>
            Essential tips for launching and scaling a successful youth provider agency
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="space-y-2">
            {[
              { id: "organize", title: "📋 Organize Your Agency", tips: GENERAL_TIPS.organize, color: "bg-primary/10 border-primary/30" },
              { id: "fund", title: "💰 Fund Your Operations", tips: GENERAL_TIPS.fund, color: "bg-accent/10 border-accent/30" },
              { id: "operate", title: "⚙️ Operate Effectively", tips: GENERAL_TIPS.operate, color: "bg-secondary/50 border-secondary" },
              { id: "grow", title: "📈 Grow & Scale", tips: GENERAL_TIPS.grow, color: "bg-muted border-muted-foreground/30" }
            ].map((section) => (
              <AccordionItem key={section.id} value={section.id} className={`border rounded-lg ${section.color}`}>
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="font-semibold">{section.title}</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <ul className="space-y-2">
                    {section.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
