import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  ArrowLeft, 
  ExternalLink,
  FileText,
  Eye,
  Globe,
  Search
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ProviderTypeId } from "@/constants/providerTypes";

interface LandingPageInfo {
  id: ProviderTypeId;
  path: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  priority: number;
}

const LANDING_PAGES: LandingPageInfo[] = [
  {
    id: "adult-day",
    path: "/provider/adult-day",
    title: "Adult Day Services Compliance Management",
    metaDescription: "Adult day program compliance tools. Activity documentation, staffing ratios, and health monitoring.",
    keywords: ["adult day services", "ADS", "day program", "activity documentation"],
    priority: 0.85
  },
  {
    id: "agency-nonmed",
    path: "/provider/agency-nonmed",
    title: "Ohio DD Agency Provider Compliance Tools",
    metaDescription: "DODD certification, staff training tracking, and compliance management for Ohio DD agency providers.",
    keywords: ["DD agency", "DODD certification", "provider compliance", "Ohio DD"],
    priority: 0.95
  },
  {
    id: "group-home",
    path: "/provider/group-home",
    title: "Ohio Group Home Compliance Software",
    metaDescription: "Compliance management for Ohio group homes. Staff scheduling, medication administration, and DODD requirements.",
    keywords: ["group home", "Ohio group home", "DODD compliance", "residential services"],
    priority: 0.9
  },
  {
    id: "home-health",
    path: "/provider/home-health",
    title: "Ohio Home Health Agency Compliance Software",
    metaDescription: "Complete compliance management for Ohio home health agencies. ODH licensing, MCO credentialing, EVV, and billing tools.",
    keywords: ["Ohio home health", "ODH license", "MCO credentialing", "EVV compliance"],
    priority: 0.95
  },
  {
    id: "icf",
    path: "/provider/icf",
    title: "ICF/IID Compliance Management Software",
    metaDescription: "Intermediate Care Facility compliance tools. Survey readiness, active treatment documentation, and CMS requirements.",
    keywords: ["ICF/IID", "intermediate care facility", "CMS compliance", "active treatment"],
    priority: 0.9
  },
  {
    id: "independent",
    path: "/provider/independent",
    title: "Independent Provider Compliance Management",
    metaDescription: "Solo provider compliance tools. Self-employment tax guidance, documentation, and billing management.",
    keywords: ["independent provider", "solo DSP", "self-employed", "DD provider"],
    priority: 0.85
  },
  {
    id: "medical-transport",
    path: "/provider/medical-transportation",
    title: "Ohio NEMT Provider Compliance Tools",
    metaDescription: "Medical transportation compliance. Vehicle inspections, driver certifications, and Medicaid billing.",
    keywords: ["NEMT", "medical transportation", "Medicaid transport", "Ohio NEMT"],
    priority: 0.9
  },
  {
    id: "money-manager",
    path: "/provider/money-manager",
    title: "Money Manager Provider Compliance Software",
    metaDescription: "Financial representative compliance tools. Account management, reporting, and fiduciary documentation.",
    keywords: ["money manager", "representative payee", "financial services", "fiduciary"],
    priority: 0.8
  },
  {
    id: "shared-living",
    path: "/provider/shared-living",
    title: "Shared Living Provider Compliance Tools",
    metaDescription: "Host home and shared living compliance management. Provider agreements, monitoring, and documentation.",
    keywords: ["shared living", "host home", "family living", "provider compliance"],
    priority: 0.85
  },
  {
    id: "youth-housing",
    path: "/provider/youth-housing",
    title: "Youth Housing Provider Compliance Software",
    metaDescription: "PCSA partnerships, youth transitions, and compliance management for Ohio youth housing providers.",
    keywords: ["youth housing", "PCSA", "foster care", "transition services"],
    priority: 0.85
  }
];

export default function AdminLandingPagesPage() {
  const totalPages = LANDING_PAGES.length;
  const highPriorityPages = LANDING_PAGES.filter(p => p.priority >= 0.9).length;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              SEO Landing Pages
            </h1>
            <p className="text-muted-foreground mt-1">
              Provider-specific landing pages optimized for search engines
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalPages}</p>
                  <p className="text-xs text-muted-foreground">Total Pages</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Search className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{highPriorityPages}</p>
                  <p className="text-xs text-muted-foreground">High Priority</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">10</p>
                  <p className="text-xs text-muted-foreground">Provider Types</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                  <Eye className="h-5 w-5 text-sky-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">SEO</p>
                  <p className="text-xs text-muted-foreground">Optimized</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Landing Pages Table */}
        <Card>
          <CardHeader>
            <CardTitle>Provider Landing Pages</CardTitle>
            <CardDescription>
              Each page is optimized for specific provider type keywords and compliance terms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Provider Type</TableHead>
                    <TableHead>Page Title</TableHead>
                    <TableHead>Path</TableHead>
                    <TableHead className="text-center">Priority</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {LANDING_PAGES.map((page) => {
                    const config = PROVIDER_TYPE_CONFIG[page.id];
                    const Icon = config.icon;
                    return (
                      <TableRow key={page.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-8 h-8 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: `${config.color}20` }}
                            >
                              <Icon className="h-4 w-4" style={{ color: config.color }} />
                            </div>
                            <span className="font-medium">{config.label}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[300px]">
                            <p className="text-sm font-medium truncate">{page.title}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {page.metaDescription.slice(0, 60)}...
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {page.path}
                          </code>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={page.priority >= 0.9 ? "default" : "secondary"}
                          >
                            {page.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link to={page.path} target="_blank">
                            <Button variant="ghost" size="sm" className="gap-1">
                              <ExternalLink className="h-4 w-4" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* SEO Details Cards */}
        <div className="mt-8 grid md:grid-cols-2 gap-4">
          {LANDING_PAGES.slice(0, 4).map((page) => {
            const config = PROVIDER_TYPE_CONFIG[page.id];
            const Icon = config.icon;
            return (
              <Card key={page.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5" style={{ color: config.color }} />
                      <CardTitle className="text-lg">{config.label}</CardTitle>
                    </div>
                    <Link to={page.path} target="_blank">
                      <Button variant="outline" size="sm" className="gap-1">
                        <Eye className="h-3 w-3" />
                        Preview
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Meta Title</p>
                    <p className="text-sm">{page.title}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
                    <p className="text-sm text-muted-foreground">{page.metaDescription}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Target Keywords</p>
                    <div className="flex flex-wrap gap-1">
                      {page.keywords.map((kw, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Links */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link to="/provider-types">
                <Button variant="outline" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Provider Types Hub
                </Button>
              </Link>
              <Link to="/start-agency">
                <Button variant="outline" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Main Landing Page
                </Button>
              </Link>
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="gap-2">
                  <FileText className="h-4 w-4" />
                  View Sitemap
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
