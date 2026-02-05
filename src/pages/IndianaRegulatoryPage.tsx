import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MapPin,
  FileText,
  Shield,
  Users,
  Building2,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Info,
} from "lucide-react";
import { indianaConfig, INDIANA_TERMINOLOGY_MAP, INDIANA_RULE_MAPPINGS } from "@/constants/stateConfigs/indiana";

const waiverPrograms = [
  {
    name: "Community Integration and Habilitation (CIH)",
    ohioEquiv: "IO Waiver",
    description: "Supports individuals with intellectual/developmental disabilities in community settings with comprehensive services.",
    services: ["Residential Habilitation", "Day Services", "Supported Employment", "Respite", "Behavioral Support"],
    eligibility: "Individuals with ID/DD who meet ICF/IID level of care",
  },
  {
    name: "Family Supports Waiver (FSW)",
    ohioEquiv: "Level One Waiver",
    description: "Provides supports to individuals living with family caregivers to prevent institutional placement.",
    services: ["Respite", "Environmental Modifications", "Adaptive Devices", "Community-Based Services"],
    eligibility: "Individuals with ID/DD living with family, under the annual budget cap",
  },
  {
    name: "Aged & Disabled (A&D) Waiver",
    ohioEquiv: "SELF Waiver",
    description: "Serves elderly individuals and persons with physical disabilities in community settings.",
    services: ["Home Health Aide", "Personal Care", "Adult Day Services", "Home-Delivered Meals"],
    eligibility: "Aged 65+ or adults with physical disabilities meeting nursing facility level of care",
  },
  {
    name: "Traumatic Brain Injury (TBI) Waiver",
    ohioEquiv: "N/A",
    description: "Specialized supports for individuals who have sustained a traumatic brain injury.",
    services: ["Neurobehavioral Services", "Structured Day Program", "Residential Services", "Supported Employment"],
    eligibility: "Individuals with documented TBI meeting institutional level of care",
  },
];

const regulatoryBodies = [
  {
    name: "Division of Disability and Rehabilitative Services (DDRS)",
    role: "Primary regulatory body for DD/ID services",
    ohioEquiv: "DODD",
    responsibilities: ["Provider certification", "Waiver administration", "Quality oversight", "Incident reporting"],
  },
  {
    name: "Office of Medicaid Policy and Planning (OMPP)",
    role: "Medicaid policy and billing oversight",
    ohioEquiv: "ODM",
    responsibilities: ["Medicaid billing rules", "Rate setting", "MCE contracts", "Claims processing"],
  },
  {
    name: "Family and Social Services Administration (FSSA)",
    role: "Parent agency overseeing all human services",
    ohioEquiv: "ODJFS (partial)",
    responsibilities: ["Policy direction", "Budget oversight", "Legislative coordination", "Inter-agency collaboration"],
  },
];

export default function IndianaRegulatoryPage() {
  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Indiana Regulatory Module</h1>
              <p className="text-sm text-muted-foreground">
                FSSA/DDRS rules, waiver types & Ohio-to-Indiana compliance mapping
              </p>
            </div>
            <Badge className="ml-auto bg-amber-500 text-white">{indianaConfig.status === "coming_soon" ? "Coming Soon" : "Active"}</Badge>
          </div>

          {/* Overview Card */}
          <Card className="mb-6 border-0 shadow-lg bg-gradient-to-br from-blue-500/10 to-indigo-500/5">
            <CardContent className="py-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-foreground">{indianaConfig.similarityToOhio}%</p>
                  <p className="text-xs text-muted-foreground">Ohio Similarity</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{waiverPrograms.length}</p>
                  <p className="text-xs text-muted-foreground">Waiver Programs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{regulatoryBodies.length}</p>
                  <p className="text-xs text-muted-foreground">Regulatory Bodies</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{indianaConfig.launchDate}</p>
                  <p className="text-xs text-muted-foreground">Target Launch</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="waivers" className="space-y-4">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="waivers">Waivers</TabsTrigger>
              <TabsTrigger value="agencies">Agencies</TabsTrigger>
              <TabsTrigger value="mapping">OH→IN Map</TabsTrigger>
              <TabsTrigger value="rules">IAC Rules</TabsTrigger>
            </TabsList>

            <TabsContent value="waivers" className="space-y-4">
              {waiverPrograms.map((waiver) => (
                <Card key={waiver.name} className="border-0 shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{waiver.name}</CardTitle>
                      {waiver.ohioEquiv !== "N/A" && (
                        <Badge variant="outline" className="text-[10px]">
                          OH: {waiver.ohioEquiv}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{waiver.description}</p>
                    <div>
                      <p className="text-xs font-medium text-foreground mb-1">Key Services:</p>
                      <div className="flex flex-wrap gap-1">
                        {waiver.services.map((s) => (
                          <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/50">
                      <Info className="h-3 w-3 mt-0.5 text-primary flex-shrink-0" />
                      <p className="text-xs text-muted-foreground"><strong>Eligibility:</strong> {waiver.eligibility}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="agencies" className="space-y-4">
              {regulatoryBodies.map((body) => (
                <Card key={body.name} className="border-0 shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{body.name}</CardTitle>
                      <Badge variant="outline" className="text-[10px]">OH: {body.ohioEquiv}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{body.role}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {body.responsibilities.map((r) => (
                        <div key={r} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          <span className="text-muted-foreground">{r}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="mapping">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-base">Ohio → Indiana Terminology Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-[400px]">
                    <div className="space-y-2">
                      {Object.entries(INDIANA_TERMINOLOGY_MAP).map(([ohio, indiana]) => (
                        <div key={ohio} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                          <Badge variant="outline" className="text-[10px] min-w-[100px] justify-center">OH: {ohio}</Badge>
                          <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <Badge className="bg-primary/20 text-primary text-[10px]">IN: {indiana}</Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rules">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-base">OAC → IAC Rule Crosswalk</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(INDIANA_RULE_MAPPINGS).map(([oac, iac]) => (
                      <div key={oac} className="flex items-center gap-3 p-3 rounded-lg border border-border/50">
                        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{oac}</p>
                          <p className="text-xs text-muted-foreground">Maps to: <strong>{iac}</strong></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
