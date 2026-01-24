import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  FileText, 
  Users, 
  DollarSign, 
  CheckCircle2, 
  XCircle,
  Home,
  Heart,
  Briefcase,
  Car,
  Utensils,
  GraduationCap,
  Shield,
  Info,
  ExternalLink,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface WaiverService {
  name: string;
  io: boolean | "limited";
  levelOne: boolean | "limited";
  self: boolean | "limited";
  selfEmpowered: boolean | "limited";
  description?: string;
}

// Comprehensive waiver comparison data
const WAIVER_SERVICES: WaiverService[] = [
  { name: "Homemaker/Personal Care", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Adult Day Support", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Vocational Habilitation", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Non-Medical Transportation", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Residential Respite", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Out-of-Home Respite", io: true, levelOne: false, self: false, selfEmpowered: false },
  { name: "Remote Support", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Integrated Employment", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Career Planning", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Community Integration", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Shared Living", io: true, levelOne: true, self: false, selfEmpowered: false },
  { name: "Residential Services (24hr)", io: true, levelOne: false, self: false, selfEmpowered: false },
  { name: "Nursing Services", io: true, levelOne: "limited", self: "limited", selfEmpowered: false },
  { name: "Participant-Directed Services", io: "limited", levelOne: true, self: true, selfEmpowered: true },
  { name: "Home Modifications", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Adaptive Equipment", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Functional Behavioral Assessment", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Behavior Support", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Emergency Assistance", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Interpreter Services", io: true, levelOne: true, self: true, selfEmpowered: true },
  { name: "Nutrition Consultation", io: true, levelOne: true, self: true, selfEmpowered: false },
  { name: "Money Management", io: false, levelOne: false, self: false, selfEmpowered: true, description: "Self-Empowered Life Funding exclusive" },
];

const WAIVER_DETAILS = [
  {
    id: "io",
    name: "Individual Options (IO)",
    description: "Most comprehensive waiver for individuals with significant support needs",
    color: "bg-blue-500",
    textColor: "text-blue-600",
    borderColor: "border-blue-500/30",
    bgLight: "bg-blue-500/10",
    annualCap: "No annual cap - based on assessed needs",
    eligibility: [
      "ICF/IID level of care required",
      "Developmental disability diagnosis",
      "Ohio resident",
      "Medicaid eligible"
    ],
    highlights: [
      "24-hour residential support available",
      "Most service options",
      "Self-direction option available",
      "No budget cap"
    ],
    limitations: [
      "Waiting list may apply",
      "Requires comprehensive assessment",
      "More extensive paperwork"
    ]
  },
  {
    id: "levelOne",
    name: "Level One",
    description: "For individuals needing moderate support who live with family or independently",
    color: "bg-green-500",
    textColor: "text-green-600",
    borderColor: "border-green-500/30",
    bgLight: "bg-green-500/10",
    annualCap: "$10,000/year for most services",
    eligibility: [
      "ICF/IID level of care required",
      "Developmental disability diagnosis",
      "Live with family or independently",
      "Medicaid eligible"
    ],
    highlights: [
      "Faster enrollment than IO",
      "Good for moderate support needs",
      "Family caregiver support",
      "Simpler administration"
    ],
    limitations: [
      "$10,000 annual budget cap",
      "No 24-hour residential",
      "Limited nursing services"
    ]
  },
  {
    id: "self",
    name: "SELF Waiver",
    description: "Self-Empowered Life Funding for maximum choice and control",
    color: "bg-purple-500",
    textColor: "text-purple-600",
    borderColor: "border-purple-500/30",
    bgLight: "bg-purple-500/10",
    annualCap: "Individual budget based on assessment",
    eligibility: [
      "ICF/IID level of care required",
      "18 years or older",
      "Ability to self-direct (with support)",
      "Medicaid eligible"
    ],
    highlights: [
      "Maximum self-direction",
      "Hire your own staff",
      "Flexible service delivery",
      "Control over budget"
    ],
    limitations: [
      "Requires fiscal intermediary",
      "More administrative responsibility",
      "Limited residential options"
    ]
  },
  {
    id: "selfEmpowered",
    name: "Self-Empowered Life Funding",
    description: "Streamlined option for individuals with lower support needs",
    color: "bg-amber-500",
    textColor: "text-amber-600",
    borderColor: "border-amber-500/30",
    bgLight: "bg-amber-500/10",
    annualCap: "Up to $5,000/year",
    eligibility: [
      "DD diagnosis (not requiring ICF level)",
      "18 years or older",
      "Lower support needs",
      "Medicaid eligible"
    ],
    highlights: [
      "Easiest enrollment",
      "No waiting list",
      "Includes money management",
      "Good for independent individuals"
    ],
    limitations: [
      "$5,000 annual cap",
      "Fewer service options",
      "No intensive supports"
    ]
  }
];

const SERVICE_CATEGORIES = [
  { name: "Residential", icon: Home, color: "text-blue-500" },
  { name: "Employment", icon: Briefcase, color: "text-green-500" },
  { name: "Day Services", icon: Users, color: "text-purple-500" },
  { name: "Transportation", icon: Car, color: "text-amber-500" },
  { name: "Health & Safety", icon: Heart, color: "text-red-500" },
  { name: "Skill Building", icon: GraduationCap, color: "text-indigo-500" },
];

export default function WaiverComparisonPage() {
  const [selectedWaivers, setSelectedWaivers] = useState<string[]>(["io", "levelOne"]);
  const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

  const toggleWaiver = (waiverId: string) => {
    if (selectedWaivers.includes(waiverId)) {
      if (selectedWaivers.length > 1) {
        setSelectedWaivers(selectedWaivers.filter(w => w !== waiverId));
      }
    } else {
      setSelectedWaivers([...selectedWaivers, waiverId]);
    }
  };

  const renderAvailability = (value: boolean | "limited") => {
    if (value === true) {
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    } else if (value === "limited") {
      return <Badge variant="outline" className="text-xs">Limited</Badge>;
    } else {
      return <XCircle className="h-5 w-5 text-muted-foreground/30" />;
    }
  };

  const filteredServices = showOnlyDifferences 
    ? WAIVER_SERVICES.filter(service => {
        const values = [
          selectedWaivers.includes("io") ? service.io : null,
          selectedWaivers.includes("levelOne") ? service.levelOne : null,
          selectedWaivers.includes("self") ? service.self : null,
          selectedWaivers.includes("selfEmpowered") ? service.selfEmpowered : null,
        ].filter(v => v !== null);
        return new Set(values.map(v => String(v))).size > 1;
      })
    : WAIVER_SERVICES;

  return (
    <Layout>
      <SEOHead
        title="Ohio Waiver Comparison Tool | IO, Level One, SELF"
        description="Compare Ohio DODD waivers side-by-side. Understand eligibility, services, and budget caps for Individual Options, Level One, SELF, and Self-Empowered Life Funding."
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Waiver Comparison Tool</h1>
              <p className="text-muted-foreground">Compare Ohio DD Waivers side-by-side</p>
            </div>
          </div>
          
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Understanding Ohio DD Waivers</AlertTitle>
            <AlertDescription>
              Ohio offers four main Home and Community-Based Services (HCBS) waivers for individuals 
              with developmental disabilities. Each waiver has different eligibility requirements, 
              services, and budget limits.
            </AlertDescription>
          </Alert>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">Waiver Overview</TabsTrigger>
            <TabsTrigger value="services">Service Comparison</TabsTrigger>
            <TabsTrigger value="eligibility">Eligibility Guide</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {WAIVER_DETAILS.map((waiver) => (
                <Card 
                  key={waiver.id}
                  className={cn(
                    "transition-all",
                    selectedWaivers.includes(waiver.id) && "ring-2 ring-primary"
                  )}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <Badge className={cn(waiver.color, "text-white")}>
                        {waiver.name}
                      </Badge>
                      <Checkbox
                        checked={selectedWaivers.includes(waiver.id)}
                        onCheckedChange={() => toggleWaiver(waiver.id)}
                      />
                    </div>
                    <CardDescription className="mt-2">{waiver.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className={cn(
                      "p-3 rounded-lg",
                      waiver.bgLight
                    )}>
                      <div className="flex items-center gap-2">
                        <DollarSign className={cn("h-5 w-5", waiver.textColor)} />
                        <span className="font-semibold">{waiver.annualCap}</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-green-600 flex items-center gap-1">
                        <Sparkles className="h-4 w-4" /> Highlights
                      </h4>
                      <ul className="space-y-1">
                        {waiver.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-muted-foreground">Limitations</h4>
                      <ul className="space-y-1">
                        {waiver.limitations.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Budget Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  {WAIVER_DETAILS.map((waiver) => (
                    <div 
                      key={waiver.id}
                      className={cn(
                        "text-center p-4 rounded-lg border",
                        waiver.borderColor,
                        waiver.bgLight
                      )}
                    >
                      <p className={cn("font-semibold text-lg", waiver.textColor)}>
                        {waiver.id === "io" ? "Unlimited" : 
                         waiver.id === "levelOne" ? "$10K" :
                         waiver.id === "self" ? "Varies" : "$5K"}
                      </p>
                      <p className="text-xs text-muted-foreground">{waiver.name}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Comparison Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex flex-wrap gap-2">
                {WAIVER_DETAILS.map((waiver) => (
                  <Button
                    key={waiver.id}
                    variant={selectedWaivers.includes(waiver.id) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleWaiver(waiver.id)}
                    className={selectedWaivers.includes(waiver.id) ? waiver.color : ""}
                  >
                    {waiver.name}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="differences"
                  checked={showOnlyDifferences}
                  onCheckedChange={(checked) => setShowOnlyDifferences(!!checked)}
                />
                <label htmlFor="differences" className="text-sm cursor-pointer">
                  Show only differences
                </label>
              </div>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">Service</TableHead>
                      {selectedWaivers.includes("io") && (
                        <TableHead className="text-center">IO</TableHead>
                      )}
                      {selectedWaivers.includes("levelOne") && (
                        <TableHead className="text-center">Level One</TableHead>
                      )}
                      {selectedWaivers.includes("self") && (
                        <TableHead className="text-center">SELF</TableHead>
                      )}
                      {selectedWaivers.includes("selfEmpowered") && (
                        <TableHead className="text-center">Self-Empowered</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredServices.map((service) => (
                      <TableRow key={service.name}>
                        <TableCell className="font-medium">
                          {service.name}
                          {service.description && (
                            <p className="text-xs text-muted-foreground">{service.description}</p>
                          )}
                        </TableCell>
                        {selectedWaivers.includes("io") && (
                          <TableCell className="text-center">
                            {renderAvailability(service.io)}
                          </TableCell>
                        )}
                        {selectedWaivers.includes("levelOne") && (
                          <TableCell className="text-center">
                            {renderAvailability(service.levelOne)}
                          </TableCell>
                        )}
                        {selectedWaivers.includes("self") && (
                          <TableCell className="text-center">
                            {renderAvailability(service.self)}
                          </TableCell>
                        )}
                        {selectedWaivers.includes("selfEmpowered") && (
                          <TableCell className="text-center">
                            {renderAvailability(service.selfEmpowered)}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button asChild>
                <Link to="/billable-services">
                  View Detailed Billing Rates
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </TabsContent>

          {/* Eligibility Tab */}
          <TabsContent value="eligibility" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {WAIVER_DETAILS.map((waiver) => (
                <Card key={waiver.id}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <div className={cn("p-2 rounded-lg", waiver.bgLight)}>
                        <Shield className={cn("h-5 w-5", waiver.textColor)} />
                      </div>
                      <CardTitle className="text-lg">{waiver.name} Eligibility</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {waiver.eligibility.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className={cn("h-4 w-4 mt-0.5", waiver.textColor)} />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>ICF Level of Care Explained</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Most waivers require "ICF/IID Level of Care" - this means the individual's 
                  needs are significant enough that they would qualify for an Intermediate Care 
                  Facility if they weren't receiving home and community-based services.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <h4 className="font-semibold mb-2">Requires ICF Level of Care</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Individual Options (IO)</li>
                      <li>• Level One</li>
                      <li>• SELF Waiver</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <h4 className="font-semibold mb-2">Lower Threshold</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Self-Empowered Life Funding</li>
                      <li className="text-muted-foreground">
                        (DD diagnosis only, no ICF requirement)
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                    <a 
                      href="https://dodd.ohio.gov/individuals-and-families/eligibility" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-5 w-5 mb-2" />
                      <span>Check Eligibility</span>
                      <span className="text-xs text-muted-foreground">DODD Website</span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                    <Link to="/consultation">
                      <Users className="h-5 w-5 mb-2" />
                      <span>Get Expert Help</span>
                      <span className="text-xs text-muted-foreground">Free Consultation</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-auto py-4 flex-col" asChild>
                    <Link to="/billable-services">
                      <DollarSign className="h-5 w-5 mb-2" />
                      <span>Billing Rates</span>
                      <span className="text-xs text-muted-foreground">Revenue Guide</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
