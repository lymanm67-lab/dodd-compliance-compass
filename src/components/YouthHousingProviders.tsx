import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Heart,
  Home,
  GraduationCap,
  DollarSign,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
  Phone,
  Clock,
  Target,
  Building,
  Lightbulb,
  Briefcase,
  Wallet,
  LayoutDashboard,
  Scale,
  Bell,
  ClipboardList,
  MapPin,
  UserPlus
} from "lucide-react";
import { Link } from "react-router-dom";
import { YouthProviderScenarios } from "./YouthProviderScenarios";
import { YouthFundingScraper } from "./YouthFundingScraper";
import { YouthFundingEmailSignup } from "./YouthFundingEmailSignup";
import { YouthRevenueCalculator } from "./YouthRevenueCalculator";
import { FinancialServicesProvider } from "./FinancialServicesProvider";
import { YouthProviderDashboard } from "./YouthProviderDashboard";
import { YouthComparisonTool } from "./YouthComparisonTool";
import { YouthFundingNotifications } from "./YouthFundingNotifications";
import { ProviderOnboardingChecklist } from "./ProviderOnboardingChecklist";
import { ProviderContractGenerator } from "./ProviderContractGenerator";
import { LandlordPartnershipFinder } from "./LandlordPartnershipFinder";
import { YouthSuccessStories } from "./YouthSuccessStories";
import { YouthEligibilityChecker } from "./YouthEligibilityChecker";
import { YouthHousingCountyMap } from "./YouthHousingCountyMap";
import { YouthReferralTracker } from "./YouthReferralTracker";
import { YouthOutcomesTracker } from "./YouthOutcomesTracker";

const YOUTH_PROGRAMS = [
  {
    id: "bridges",
    name: "Bridges Program",
    agency: "Ohio Department of Job and Family Services (ODJFS)",
    ageRange: "18-21",
    description: "Transitional housing and support services for youth aging out of foster care who are in school, employed, or have a disability.",
    eligibility: [
      "Ages 18-21",
      "Was in foster care on or after 18th birthday",
      "In school, employed, or have a documented disability",
      "Able to live independently with minimal supervision"
    ],
    services: [
      "Monthly housing stipend ($750-$1,200)",
      "Case management support",
      "Life skills coaching",
      "Education and employment assistance",
      "Health insurance coordination",
      "Medicaid eligibility continuation"
    ],
    fundingPerYouth: "$1,500 - $2,500/month (varies by county)",
    providerRequirements: [
      "Contract with county PCSA (Children Services)",
      "Background checks for all staff",
      "Trauma-informed care training",
      "24/7 on-call support availability",
      "Regular case management meetings"
    ],
    contactInfo: {
      website: "https://jfs.ohio.gov/bridges",
      phone: "Contact your local PCSA"
    }
  },
  {
    id: "iloh",
    name: "Independent Living Ohio (ILOH)",
    agency: "Ohio Department of Job and Family Services (ODJFS)",
    ageRange: "16-21",
    description: "Prepares foster youth for adulthood through life skills training, education support, and housing assistance.",
    eligibility: [
      "Ages 16-21",
      "Currently or formerly in foster care",
      "Participated in IL program before turning 18"
    ],
    services: [
      "Life skills training",
      "Educational support and scholarships",
      "Employment readiness",
      "Housing search assistance",
      "Financial literacy education",
      "Mentorship connections"
    ],
    fundingPerYouth: "$1,000 - $1,500/month for housing component",
    providerRequirements: [
      "ODJFS certification as IL provider",
      "Trained life skills coaches",
      "Youth development curriculum",
      "Documentation and outcome tracking"
    ],
    contactInfo: {
      website: "https://jfs.ohio.gov/ofc/ILOH.stm",
      phone: "Contact your local PCSA"
    }
  },
  {
    id: "ohtf",
    name: "Ohio Housing Trust Fund (Youth Set-Aside)",
    agency: "Ohio Housing Finance Agency (OHFA)",
    ageRange: "18-24",
    description: "Funding for organizations providing housing to homeless or at-risk young adults, including former foster youth.",
    eligibility: [
      "Ages 18-24",
      "Homeless or at risk of homelessness",
      "Former foster care youth prioritized"
    ],
    services: [
      "Rental assistance",
      "Emergency housing",
      "Transitional housing programs",
      "Rapid rehousing support"
    ],
    fundingPerYouth: "Varies by program design",
    providerRequirements: [
      "501(c)(3) nonprofit or government agency",
      "Experience serving homeless youth",
      "Housing quality standards compliance",
      "Coordinated Entry participation"
    ],
    contactInfo: {
      website: "https://ohiohome.org",
      phone: "614-466-7970"
    }
  },
  {
    id: "passport-youth",
    name: "PASSPORT (Youth with DD)",
    agency: "Ohio Department of Aging / DODD Coordination",
    ageRange: "18-21",
    description: "For youth with developmental disabilities aging out of foster care who also qualify for DD services.",
    eligibility: [
      "Ages 18-21",
      "Documented developmental disability",
      "Former foster care or kinship",
      "DODD eligibility determination"
    ],
    services: [
      "Case management",
      "Home modifications",
      "Personal care assistance",
      "Homemaker services",
      "Adult day services"
    ],
    fundingPerYouth: "$2,000 - $4,000/month based on assessed need",
    providerRequirements: [
      "DODD provider certification",
      "DD waiver service experience",
      "Transition planning expertise",
      "Cross-system coordination ability"
    ],
    contactInfo: {
      website: "https://dodd.ohio.gov",
      phone: "Contact your County Board of DD"
    }
  }
];

const PROVIDER_STEPS = [
  {
    step: 1,
    title: "Assess Your Fit",
    description: "Determine which program aligns with your capacity",
    details: [
      "Bridges requires minimal supervision capacity",
      "ILOH needs structured life skills curriculum",
      "Housing Trust Fund serves homeless population",
      "PASSPORT/DD requires DODD certification"
    ]
  },
  {
    step: 2,
    title: "Contact Funding Agency",
    description: "Reach out to learn about current opportunities",
    details: [
      "Contact county PCSA for Bridges/ILOH",
      "Apply to OHFA for Housing Trust Fund",
      "Connect with County Board of DD for PASSPORT"
    ]
  },
  {
    step: 3,
    title: "Complete Training Requirements",
    description: "All programs require specialized training",
    details: [
      "Trauma-informed care certification",
      "Adolescent brain development training",
      "Life skills facilitation",
      "Crisis intervention/de-escalation",
      "Mandated reporter training"
    ]
  },
  {
    step: 4,
    title: "Develop Housing Capacity",
    description: "Prepare physical spaces for youth",
    details: [
      "Secure appropriate housing units",
      "Ensure safety and accessibility",
      "Establish landlord partnerships",
      "Create youth-friendly environments"
    ]
  },
  {
    step: 5,
    title: "Build Support Infrastructure",
    description: "Establish wrap-around services",
    details: [
      "Hire qualified case managers",
      "Create 24/7 on-call system",
      "Develop community partnerships",
      "Establish outcome tracking systems"
    ]
  }
];

const STARTUP_COSTS = {
  small: {
    label: "Small (1-3 youth)",
    range: "$15,000 - $40,000",
    breakdown: [
      "Security deposits: $3,000 - $9,000",
      "Furnishings: $2,000 - $6,000",
      "Staff training: $2,000 - $5,000",
      "Operating reserve: $5,000 - $15,000",
      "Insurance/legal: $3,000 - $5,000"
    ]
  },
  medium: {
    label: "Medium (4-10 youth)",
    range: "$40,000 - $100,000",
    breakdown: [
      "Security deposits: $10,000 - $25,000",
      "Furnishings: $8,000 - $20,000",
      "Staff hiring/training: $10,000 - $25,000",
      "Operating reserve: $10,000 - $25,000",
      "Insurance/legal/admin: $5,000 - $10,000"
    ]
  },
  large: {
    label: "Large (10+ youth)",
    range: "$100,000 - $250,000+",
    breakdown: [
      "Property/facilities: $30,000 - $80,000",
      "Furnishings/equipment: $20,000 - $50,000",
      "Staff team hiring: $25,000 - $60,000",
      "Operating reserve: $20,000 - $50,000",
      "Infrastructure/systems: $10,000 - $20,000"
    ]
  }
};

export function YouthHousingProviders() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <Badge className="mb-4 bg-heart/10 text-heart border-heart/30">
          <Heart className="h-3 w-3 mr-1" />
          Youth Transition Housing
        </Badge>
        <h2 className="text-3xl font-bold mb-4">
          Supporting Youth Aging Out of Care
        </h2>
        <p className="text-muted-foreground max-w-3xl mx-auto">
          Each year, over 800 young adults in Ohio "age out" of foster care at age 18 without 
          permanent family connections. Providers play a critical role in helping these youth 
          transition successfully to adulthood.
        </p>
      </div>

      {/* Key Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Youth Age Out Annually", value: "800+", icon: Users },
          { label: "Need Housing Support", value: "65%", icon: Home },
          { label: "Programs Available", value: "4+", icon: Target },
          { label: "Funding Per Youth", value: "$1.5K-$4K/mo", icon: DollarSign }
        ].map((stat, i) => (
          <Card key={i} className="text-center">
            <CardContent className="pt-6">
              <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-primary">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="dashboard" className="gap-1"><LayoutDashboard className="h-3 w-3" />Dashboard</TabsTrigger>
          <TabsTrigger value="map" className="gap-1"><MapPin className="h-3 w-3" />Map</TabsTrigger>
          <TabsTrigger value="referrals" className="gap-1"><UserPlus className="h-3 w-3" />Referrals</TabsTrigger>
          <TabsTrigger value="outcomes" className="gap-1"><Target className="h-3 w-3" />Outcomes</TabsTrigger>
          <TabsTrigger value="eligibility" className="gap-1"><Target className="h-3 w-3" />Eligibility</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="comparison" className="gap-1"><Scale className="h-3 w-3" />Compare</TabsTrigger>
          <TabsTrigger value="checklist" className="gap-1"><ClipboardList className="h-3 w-3" />Checklist</TabsTrigger>
          <TabsTrigger value="contracts">Contracts</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="calculator">Calculator</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="alerts" className="gap-1"><Bell className="h-3 w-3" />Alerts</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          <YouthProviderDashboard />
        </TabsContent>

        {/* Map Tab */}
        <TabsContent value="map" className="space-y-6">
          <YouthHousingCountyMap />
        </TabsContent>

        {/* Referrals Tab */}
        <TabsContent value="referrals" className="space-y-6">
          <YouthReferralTracker />
        </TabsContent>

        {/* Outcomes Tab */}
        <TabsContent value="outcomes" className="space-y-6">
          <YouthOutcomesTracker />
        </TabsContent>

        {/* Eligibility Checker Tab */}
        <TabsContent value="eligibility" className="space-y-6">
          <YouthEligibilityChecker />
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison" className="space-y-6">
          <YouthComparisonTool />
        </TabsContent>

        {/* Checklist Tab */}
        <TabsContent value="checklist" className="space-y-6">
          <ProviderOnboardingChecklist />
        </TabsContent>

        {/* Contracts Tab */}
        <TabsContent value="contracts" className="space-y-6">
          <ProviderContractGenerator />
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <YouthFundingNotifications />
        </TabsContent>

        {/* Programs Tab */}
        <TabsContent value="programs" className="space-y-6">
          <Accordion type="multiple" className="space-y-4">
            {YOUTH_PROGRAMS.map(program => (
              <AccordionItem key={program.id} value={program.id} className="border rounded-xl px-6">
                <AccordionTrigger className="py-4">
                  <div className="flex items-start gap-4 text-left">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{program.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Ages {program.ageRange} • {program.agency}
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-6">
                  <div className="space-y-6 pl-16">
                    <p className="text-muted-foreground">{program.description}</p>

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Eligibility */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          Youth Eligibility
                        </h4>
                        <ul className="space-y-1">
                          {program.eligibility.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Services */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Heart className="h-4 w-4 text-primary" />
                          Services Covered
                        </h4>
                        <ul className="space-y-1">
                          {program.services.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Provider Requirements */}
                    <div className="p-4 rounded-lg bg-muted/50">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Provider Requirements
                      </h4>
                      <ul className="grid md:grid-cols-2 gap-2">
                        {program.providerRequirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="text-primary">•</span> {req}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Funding & Contact */}
                    <div className="flex flex-wrap gap-4 items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <div>
                        <div className="text-sm text-muted-foreground">Funding Per Youth</div>
                        <div className="font-bold text-lg text-[hsl(var(--traffic-green))]">
                          {program.fundingPerYouth}
                        </div>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <a href={program.contactInfo.website} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Learn More
                        </a>
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        {/* Become a Provider Tab */}
        <TabsContent value="become-provider" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Steps to Become a Youth Housing Provider
              </CardTitle>
              <CardDescription>
                Follow this roadmap to start serving transition-age youth
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {PROVIDER_STEPS.map((step, i) => (
                  <div key={step.step} className="flex gap-4">
                    <div className="shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        {step.step}
                      </div>
                      {i < PROVIDER_STEPS.length - 1 && (
                        <div className="w-0.5 h-16 bg-primary/20 ml-5 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <h4 className="font-semibold text-lg">{step.title}</h4>
                      <p className="text-muted-foreground mb-3">{step.description}</p>
                      <ul className="space-y-1">
                        {step.details.map((detail, j) => (
                          <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tips Card */}
          <Card className="bg-accent/5 border-accent/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent-foreground">
                <Lightbulb className="h-5 w-5 text-accent" />
                Pro Tips for Success
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {[
                  "Start with Bridges program—lower barrier to entry than ILOH",
                  "Partner with existing child welfare agencies for referrals",
                  "Youth thrive with consistent, trauma-informed staff",
                  "Build relationships with landlords who understand this population",
                  "Track outcomes—funders want to see youth success data",
                  "Connect youth to education and employment resources early"
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-accent font-bold">•</span>
                    <span className="text-muted-foreground">{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-6">
          <YouthProviderScenarios />
        </TabsContent>

        {/* Calculator Tab */}
        <TabsContent value="calculator" className="space-y-6">
          <YouthRevenueCalculator />
        </TabsContent>

        {/* Financial Services Tab */}
        <TabsContent value="financial" className="space-y-6">
          <FinancialServicesProvider />
        </TabsContent>

        {/* Costs Tab */}
        <TabsContent value="costs" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {Object.entries(STARTUP_COSTS).map(([key, data]) => (
              <Card key={key} className={key === "medium" ? "border-primary shadow-lg" : ""}>
                {key === "medium" && (
                  <div className="bg-primary text-primary-foreground text-center py-1 text-sm font-medium">
                    Most Common
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg">{data.label}</CardTitle>
                  <div className="text-2xl font-bold text-primary">{data.range}</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {data.breakdown.map((item, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <DollarSign className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-semibold mb-1">Funding Note</h4>
                  <p className="text-sm text-muted-foreground">
                    Unlike DD waiver services, youth housing programs often require upfront 
                    investment before contracts are secured. However, some County PCSA offices 
                    offer startup grants or advance payments for qualified providers.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources" className="space-y-6">
          {/* Email Signup */}
          <YouthFundingEmailSignup />

          {/* Funding Scraper */}
          <YouthFundingScraper />

          {/* Landlord Finder */}
          <LandlordPartnershipFinder />

          {/* Success Stories */}
          <YouthSuccessStories />

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-primary" />
                  Key Contacts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "ODJFS Office of Families & Children", phone: "614-466-1213" },
                  { name: "Ohio Housing Finance Agency", phone: "614-466-7970" },
                  { name: "Foster Care Alumni of America - Ohio", phone: "614-461-8899" },
                  { name: "National Safe Place Network", phone: "888-290-7233" }
                ].map((contact, i) => (
                  <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span className="text-sm font-medium">{contact.name}</span>
                    <Badge variant="secondary">{contact.phone}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ExternalLink className="h-5 w-5 text-primary" />
                  Helpful Links
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { name: "Bridges Program Guide", url: "https://jfs.ohio.gov/bridges" },
                  { name: "Ohio Youth Advisory Board", url: "https://oyab.ohio.gov" },
                  { name: "Jim Casey Youth Opportunities", url: "https://www.aecf.org/work/jim-casey-youth-opportunities-initiative" },
                  { name: "National Alliance to End Homelessness", url: "https://endhomelessness.org/resource/youth/" }
                ].map((link, i) => (
                  <Button key={i} variant="ghost" className="w-full justify-start" asChild>
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      {link.name}
                    </a>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
