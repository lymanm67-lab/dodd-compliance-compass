import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check, X, Sparkles, MapPin, Star, MessageSquare, GitCompare, Lock } from "lucide-react";

interface CountyFeature {
  name: string;
  description: string;
  free: boolean;
  growth: boolean;
  professional: boolean;
}

const countyFeatures: CountyFeature[] = [
  {
    name: "County Boards Directory",
    description: "Browse all 88 Ohio County Boards of DD",
    free: true,
    growth: true,
    professional: true,
  },
  {
    name: "Interactive Ohio Map",
    description: "Visual grid map for quick county selection",
    free: true,
    growth: true,
    professional: true,
  },
  {
    name: "Provider Search (GIS)",
    description: "Find certified providers by location",
    free: true,
    growth: true,
    professional: true,
  },
  {
    name: "Grid & List Views",
    description: "Multiple display options for browsing",
    free: true,
    growth: true,
    professional: true,
  },
  {
    name: "Search & Filter",
    description: "Find counties by name or region",
    free: true,
    growth: true,
    professional: true,
  },
  {
    name: "Save Favorite Counties",
    description: "Quick access to your preferred boards",
    free: false,
    growth: true,
    professional: true,
  },
  {
    name: "County Board Contact Forms",
    description: "Submit inquiries directly to boards",
    free: false,
    growth: true,
    professional: true,
  },
  {
    name: "Favorites Management",
    description: "Organize and manage saved counties",
    free: false,
    growth: true,
    professional: true,
  },
  {
    name: "Side-by-Side Comparison",
    description: "Compare up to 4 county boards",
    free: false,
    growth: false,
    professional: true,
  },
  {
    name: "Contact Info Export",
    description: "Export county contact details",
    free: false,
    growth: false,
    professional: true,
  },
  {
    name: "Services Comparison Matrix",
    description: "Compare services across counties",
    free: false,
    growth: false,
    professional: true,
  },
];

function FeatureCheck({ available }: { available: boolean }) {
  if (available) {
    return (
      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[hsl(var(--traffic-green))]/20">
        <Check className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
      </div>
    );
  }
  return (
    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted">
      <X className="h-4 w-4 text-muted-foreground" />
    </div>
  );
}

export function CountyBoardsComparisonTable() {
  return (
    <Card className="border-accent/20">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-center gap-2 mb-2">
          <MapPin className="h-5 w-5 text-accent" />
          <Badge variant="secondary" className="text-xs">
            County Boards Tools
          </Badge>
        </div>
        <CardTitle className="text-2xl font-display">
          County Boards Feature Comparison
        </CardTitle>
        <CardDescription className="max-w-2xl mx-auto">
          Access Ohio's 88 County Boards of DD with tools that scale with your needs
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2">
                <TableHead className="w-[300px] bg-muted/50">Feature</TableHead>
                <TableHead className="text-center bg-muted/50 min-w-[90px] sm:min-w-[120px]">
                  <div className="flex flex-col items-center gap-1">
                    <Badge variant="outline" className="border-[hsl(var(--traffic-green))]/50 text-[hsl(var(--traffic-green))] text-[10px] sm:text-xs whitespace-nowrap">
                      Free
                    </Badge>
                    <span className="text-[10px] sm:text-xs font-normal text-muted-foreground">Free</span>
                  </div>
                </TableHead>
                <TableHead className="text-center bg-muted/50 min-w-[90px] sm:min-w-[120px]">
                  <div className="flex flex-col items-center gap-1">
                    <Badge className="bg-accent/10 text-accent border-accent/30 text-[10px] sm:text-xs whitespace-nowrap">
                      Growth
                    </Badge>
                    <span className="text-[10px] sm:text-xs font-normal text-muted-foreground">$627/quarter</span>
                  </div>
                </TableHead>
                <TableHead className="text-center bg-accent/5 min-w-[90px] sm:min-w-[120px]">
                  <div className="flex flex-col items-center gap-1">
                    <Badge className="bg-primary/10 text-primary border-primary/30 text-[10px] sm:text-xs whitespace-nowrap">
                      <Sparkles className="h-3 w-3 mr-1 shrink-0" />
                      <span className="hidden sm:inline">Professional</span>
                      <span className="sm:hidden">Pro</span>
                    </Badge>
                    <span className="text-[10px] sm:text-xs font-normal text-muted-foreground">$1,047/quarter</span>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {countyFeatures.map((feature, index) => (
                <TableRow 
                  key={feature.name}
                  className={index % 2 === 0 ? "bg-background" : "bg-muted/20"}
                >
                  <TableCell className="font-medium">
                    <div className="flex items-start gap-2">
                      {!feature.free && (
                        <Lock className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                      )}
                      <div>
                        <span className="text-foreground">{feature.name}</span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <FeatureCheck available={feature.free} />
                  </TableCell>
                  <TableCell className="text-center">
                    <FeatureCheck available={feature.growth} />
                  </TableCell>
                  <TableCell className="text-center bg-accent/5">
                    <FeatureCheck available={feature.professional} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Tier highlights */}
        <div className="grid md:grid-cols-3 gap-4 p-6 bg-muted/30 border-t">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-background border">
            <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-foreground">Free Tier</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Full directory access with search, filtering, and interactive map navigation
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg bg-background border border-accent/20">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
              <Star className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-foreground">Growth Tier</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Save favorites and contact boards directly for personalized workflow
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/5 border border-primary/20">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <GitCompare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-foreground">Professional Tier</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Advanced comparison tools for strategic county board analysis
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="p-6 bg-gradient-to-r from-accent/5 to-primary/5 border-t flex flex-col sm:flex-row items-center justify-center gap-4">
          <p className="text-sm text-muted-foreground text-center">
            Start exploring Ohio's County Boards today
          </p>
          <div className="flex gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/resources">
                <MapPin className="h-4 w-4 mr-2" />
                Browse Directory
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/pricing">
                <Sparkles className="h-4 w-4 mr-2" />
                View All Plans
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
