import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { PartnershipWorkflow } from "@/components/county-board/PartnershipWorkflow";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  Building2, 
  Users, 
  Search,
  MapPin,
  Phone,
  Mail,
  Globe,
  Star,
  CheckCircle2,
  Clock,
  FileText,
  BarChart3,
  Shield,
  Award,
  ExternalLink
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

interface CountyBoard {
  id: string;
  name: string;
  county: string;
  region: string;
  contactName: string;
  phone: string;
  email: string;
  website: string;
  providersServed: number;
  individualsServed: number;
  partnerStatus: "partner" | "prospect" | "none";
}

interface ProviderListing {
  id: string;
  name: string;
  services: string[];
  counties: string[];
  rating: number;
  certifications: string[];
  capacity: "accepting" | "limited" | "waitlist";
}

const OHIO_COUNTY_BOARDS: CountyBoard[] = [
  {
    id: "franklin",
    name: "Franklin County Board of DD",
    county: "Franklin",
    region: "Central",
    contactName: "Jed Morison",
    phone: "(614) 475-6440",
    email: "contact@fcbdd.org",
    website: "https://www.fcbdd.org",
    providersServed: 245,
    individualsServed: 12500,
    partnerStatus: "partner"
  },
  {
    id: "cuyahoga",
    name: "Cuyahoga County Board of DD",
    county: "Cuyahoga",
    region: "Northeast",
    contactName: "Kelly Petty",
    phone: "(216) 241-8230",
    email: "info@cuyahogabdd.org",
    website: "https://www.cuyahogabdd.org",
    providersServed: 312,
    individualsServed: 18200,
    partnerStatus: "prospect"
  },
  {
    id: "hamilton",
    name: "Hamilton County DD Services",
    county: "Hamilton",
    region: "Southwest",
    contactName: "Michael Patton",
    phone: "(513) 794-3300",
    email: "hcddinfo@hcddservices.org",
    website: "https://www.hcddservices.org",
    providersServed: 198,
    individualsServed: 9800,
    partnerStatus: "prospect"
  },
  {
    id: "summit",
    name: "Summit DD",
    county: "Summit",
    region: "Northeast",
    contactName: "Lisa Burroughs",
    phone: "(330) 634-8000",
    email: "info@summitdd.org",
    website: "https://www.summitdd.org",
    providersServed: 156,
    individualsServed: 7200,
    partnerStatus: "none"
  },
  {
    id: "montgomery",
    name: "Montgomery County Board of DD",
    county: "Montgomery",
    region: "Southwest",
    contactName: "Pamela Combs",
    phone: "(937) 837-9200",
    email: "contact@mcbdds.org",
    website: "https://www.mcbdds.org",
    providersServed: 142,
    individualsServed: 6500,
    partnerStatus: "none"
  }
];

const SAMPLE_PROVIDERS: ProviderListing[] = [
  {
    id: "1",
    name: "Sunrise Community Services",
    services: ["Homemaker/Personal Care", "Adult Day Support", "Remote Support"],
    counties: ["Franklin", "Delaware", "Licking"],
    rating: 4.8,
    certifications: ["DODD Certified", "CARF Accredited"],
    capacity: "accepting"
  },
  {
    id: "2",
    name: "Community Living Options",
    services: ["Residential Services", "Vocational Habilitation", "Transportation"],
    counties: ["Franklin", "Fairfield", "Pickaway"],
    rating: 4.6,
    certifications: ["DODD Certified"],
    capacity: "limited"
  },
  {
    id: "3",
    name: "Independence First Ohio",
    services: ["Self-Empowered Life Funding", "Non-Medical Transportation", "Career Planning"],
    counties: ["Franklin", "Union", "Madison"],
    rating: 4.9,
    certifications: ["DODD Certified", "CARF Accredited", "ACHC Certified"],
    capacity: "waitlist"
  }
];

const PORTAL_FEATURES = [
  {
    icon: <Search className="h-6 w-6" />,
    title: "Provider Directory",
    description: "Searchable database of certified providers by service type and county"
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: "Performance Dashboards",
    description: "Real-time analytics on provider compliance and service quality"
  },
  {
    icon: <FileText className="h-6 w-6" />,
    title: "Referral Management",
    description: "Streamlined referral workflow from SSA to provider"
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: "Compliance Monitoring",
    description: "Automated tracking of provider certifications and audits"
  }
];

export default function CountyBoardPortalPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");

  const filteredBoards = OHIO_COUNTY_BOARDS.filter(board => {
    const matchesSearch = board.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         board.county.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === "all" || board.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const getCapacityBadge = (capacity: ProviderListing["capacity"]) => {
    switch (capacity) {
      case "accepting":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Accepting</Badge>;
      case "limited":
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Limited</Badge>;
      case "waitlist":
        return <Badge variant="secondary">Waitlist</Badge>;
    }
  };

  const getPartnerBadge = (status: CountyBoard["partnerStatus"]) => {
    switch (status) {
      case "partner":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Partner</Badge>;
      case "prospect":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">In Discussion</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <DemoDataBadge className="mb-4" />
      <PageSEOConfig page="countyBoard" />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-7 w-7 text-primary" />
            County Board Partnership Portal
          </h1>
          <p className="text-muted-foreground mt-1">
            B2B platform connecting County Boards with certified providers
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto">
          +1 Competitive Point
        </Badge>
      </div>

      {/* Feature Overview */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PORTAL_FEATURES.map((feature, index) => (
              <div key={index} className="flex flex-col items-center text-center p-3">
                <div className="p-3 rounded-full bg-primary/10 text-primary mb-2">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-sm">{feature.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="directory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="directory">County Boards</TabsTrigger>
          <TabsTrigger value="providers">Provider Directory</TabsTrigger>
          <TabsTrigger value="partnerships">Partnerships</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="directory" className="space-y-4">
          {/* Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by county or board name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {["all", "Central", "Northeast", "Southwest"].map((region) => (
                <Button
                  key={region}
                  variant={selectedRegion === region ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedRegion(region)}
                >
                  {region === "all" ? "All Regions" : region}
                </Button>
              ))}
            </div>
          </div>

          {/* County Board Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBoards.map((board) => (
              <Card key={board.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{board.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" />
                        {board.county} County • {board.region}
                      </CardDescription>
                    </div>
                    {getPartnerBadge(board.partnerStatus)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-lg font-bold text-primary">{board.providersServed}</div>
                      <div className="text-xs text-muted-foreground">Providers</div>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-lg font-bold text-primary">{board.individualsServed.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Individuals</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{board.contactName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{board.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs truncate">{board.email}</span>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full" size="sm">
                    <Globe className="h-4 w-4 mr-2" />
                    Visit Website
                    <ExternalLink className="h-3 w-3 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="providers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Provider Directory</CardTitle>
              <CardDescription>
                Certified providers searchable by County Boards for referrals
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {SAMPLE_PROVIDERS.map((provider) => (
                <div key={provider.id} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{provider.name}</h3>
                        {getCapacityBadge(provider.capacity)}
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="text-sm font-medium">{provider.rating}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {provider.services.map((service, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <MapPin className="h-4 w-4" />
                        {provider.counties.join(", ")} Counties
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {provider.certifications.map((cert, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            <Award className="h-3 w-3 mr-1" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm">View Profile</Button>
                      <Button size="sm" variant="outline">Contact</Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partnerships" className="space-y-4">
          <PartnershipWorkflow />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Partner Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>County Boards Engaged</span>
                      <span className="font-medium">2 / 88</span>
                    </div>
                    <Progress value={2.3} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 rounded bg-green-50 dark:bg-green-900/20">
                      <div className="text-lg font-bold text-green-600">1</div>
                      <div className="text-xs text-muted-foreground">Partners</div>
                    </div>
                    <div className="p-2 rounded bg-blue-50 dark:bg-blue-900/20">
                      <div className="text-lg font-bold text-blue-600">1</div>
                      <div className="text-xs text-muted-foreground">Prospects</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Referral Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pending Referrals</span>
                    <Badge>12</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">In Progress</span>
                    <Badge variant="secondary">8</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Completed (MTD)</span>
                    <Badge variant="outline">34</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Platform Reach</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">12,745</div>
                    <div className="text-sm text-foreground">Individuals via Partners</div>
                  </div>
                  <div className="text-center pt-2 border-t">
                    <div className="text-lg font-semibold">247</div>
                    <div className="text-xs text-muted-foreground">Providers on Platform</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Partnership Roadmap</CardTitle>
              <CardDescription>Expansion plan for county board partnerships</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                  <div>
                    <h4 className="font-semibold">Q1 2026: Franklin County</h4>
                    <p className="text-sm text-foreground">Pilot partnership with largest Ohio county board</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <Clock className="h-6 w-6 text-blue-600" />
                  <div>
                    <h4 className="font-semibold">Q2 2026: Northeast Region</h4>
                    <p className="text-sm text-foreground">Expand to Cuyahoga, Summit, and Lake counties</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg border">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                  <div>
                    <h4 className="font-semibold">Q3-Q4 2026: Statewide</h4>
                    <p className="text-sm text-foreground">Roll out to remaining 80+ county boards</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
