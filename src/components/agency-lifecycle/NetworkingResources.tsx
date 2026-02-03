import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ExternalLink,
  Users,
  Building2,
  Globe,
  MapPin,
  Heart,
  Handshake,
  GraduationCap,
  Calendar,
  Star,
  Check,
  Target
} from "lucide-react";
import { useFavoriteCountyBoards } from "@/hooks/useFavoriteCountyBoards";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";
import { PROVIDER_NETWORKING_ORGS } from "@/data/providerSpecificClientData";

interface Organization {
  id: string;
  name: string;
  description: string;
  benefits: string[];
  website: string;
  membershipCost?: string;
  category: "professional" | "advocacy" | "county" | "training";
  featured?: boolean;
}

const PROFESSIONAL_ORGS: Organization[] = [
  {
    id: "oacbdd",
    name: "Ohio Association of County Boards of DD (OACBDD)",
    description: "The statewide association representing Ohio's 88 County Boards of Developmental Disabilities",
    benefits: [
      "Access to county board contacts and resources",
      "Legislative updates and advocacy opportunities",
      "Training and conference opportunities",
      "Networking with county board professionals"
    ],
    website: "https://www.oacbdd.org",
    category: "professional",
    featured: true
  },
  {
    id: "opra",
    name: "Ohio Provider Resource Association (OPRA)",
    description: "The leading voice for DD service providers in Ohio",
    benefits: [
      "Provider advocacy at state level",
      "Compliance resources and updates",
      "Provider networking events",
      "Training and professional development",
      "Legislative monitoring and alerts"
    ],
    website: "https://www.opra.org",
    membershipCost: "Varies by agency size",
    category: "professional",
    featured: true
  },
  {
    id: "ancor",
    name: "ANCOR (American Network of Community Options)",
    description: "National network representing providers of community living and employment supports",
    benefits: [
      "National advocacy representation",
      "Best practices and research",
      "Annual conference and events",
      "Policy updates and alerts",
      "Networking with providers nationwide"
    ],
    website: "https://www.ancor.org",
    membershipCost: "Based on revenue",
    category: "professional"
  },
  {
    id: "ohca",
    name: "Ohio Health Care Association (OHCA)",
    description: "Association for long-term care providers including those serving individuals with DD",
    benefits: [
      "Regulatory compliance support",
      "Quality improvement resources",
      "Education and training",
      "Legislative advocacy"
    ],
    website: "https://www.ohca.org",
    membershipCost: "Varies",
    category: "professional"
  }
];

const ADVOCACY_ORGS: Organization[] = [
  {
    id: "thearcohio",
    name: "The Arc of Ohio",
    description: "Advocacy organization promoting rights and opportunities for people with intellectual and developmental disabilities",
    benefits: [
      "Self-advocacy training",
      "Policy advocacy support",
      "Family support resources",
      "Community engagement opportunities"
    ],
    website: "https://www.thearcofohio.org",
    category: "advocacy",
    featured: true
  },
  {
    id: "ocali",
    name: "OCALI (Ohio Center for Autism and Low Incidence)",
    description: "Resources for autism and low-incidence disabilities",
    benefits: [
      "Free training resources",
      "Technical assistance",
      "Autism resources and tools",
      "Professional development"
    ],
    website: "https://www.ocali.org",
    membershipCost: "Free resources available",
    category: "advocacy"
  },
  {
    id: "ood",
    name: "Opportunities for Ohioans with Disabilities (OOD)",
    description: "State agency providing vocational rehabilitation and employment services",
    benefits: [
      "Employment support partnerships",
      "Vocational rehabilitation referrals",
      "Training resources",
      "Business partnerships"
    ],
    website: "https://ood.ohio.gov",
    category: "advocacy"
  }
];

const TRAINING_ORGS: Organization[] = [
  {
    id: "doddtraining",
    name: "DODD Training Center",
    description: "Official training resources from the Ohio Department of Developmental Disabilities",
    benefits: [
      "Required certification training",
      "Compliance training",
      "Free online courses",
      "DSP training resources"
    ],
    website: "https://dodd.ohio.gov/training",
    membershipCost: "Free",
    category: "training",
    featured: true
  },
  {
    id: "nadsp",
    name: "NADSP (National Alliance for Direct Support Professionals)",
    description: "National organization focused on DSP workforce development",
    benefits: [
      "DSP certification programs",
      "Training curriculum",
      "Competency standards",
      "Professional recognition"
    ],
    website: "https://www.nadsp.org",
    category: "training"
  },
  {
    id: "collegeoddp",
    name: "College of Direct Support",
    description: "Online training platform for DD professionals",
    benefits: [
      "Comprehensive online courses",
      "CE credit opportunities",
      "Competency-based training",
      "Progress tracking"
    ],
    website: "https://info.collegeofdirectsupport.com",
    membershipCost: "Subscription-based",
    category: "training"
  }
];

// Ohio County Boards (partial list - featured counties)
const COUNTY_BOARDS = [
  { name: "Franklin County", website: "https://www.fcbdd.org", city: "Columbus" },
  { name: "Cuyahoga County", website: "https://cuyahogabdd.org", city: "Cleveland" },
  { name: "Hamilton County", website: "https://www.hcbdd.org", city: "Cincinnati" },
  { name: "Montgomery County", website: "https://mcbdds.org", city: "Dayton" },
  { name: "Summit County", website: "https://www.summitdd.org", city: "Akron" },
  { name: "Lucas County", website: "https://lucasdd.org", city: "Toledo" },
  { name: "Stark County", website: "https://starkdd.org", city: "Canton" },
  { name: "Butler County", website: "https://bcbdd.org", city: "Hamilton" },
  { name: "Lorain County", website: "https://www.lcbdd.org", city: "Elyria" },
  { name: "Lake County", website: "https://lakebdd.org", city: "Painesville" },
  { name: "Mahoning County", website: "https://www.mahoningcbdd.org", city: "Youngstown" },
  { name: "Trumbull County", website: "https://www.tcbdd.org", city: "Warren" },
];

export function NetworkingResources() {
  const [activeTab, setActiveTab] = useState("professional");
  const { favorites, toggleFavorite, isFavorite } = useFavoriteCountyBoards();
  const { getProviderInfo, selectedProvider } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;

  const renderOrgCard = (org: Organization) => (
    <motion.div
      key={org.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full"
    >
      <Card className={cn(
        "h-full transition-all hover:shadow-md",
        org.featured && "border-primary/30 bg-primary/5"
      )}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg leading-tight">{org.name}</CardTitle>
            {org.featured && (
              <Badge className="shrink-0 gap-1">
                <Star className="w-3 h-3" />
                Featured
              </Badge>
            )}
          </div>
          <CardDescription>{org.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2">Benefits:</p>
            <ul className="space-y-1">
              {org.benefits.slice(0, 4).map((benefit, idx) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
          
          {org.membershipCost && (
            <p className="text-xs text-muted-foreground">
              <span className="font-medium">Cost:</span> {org.membershipCost}
            </p>
          )}
          
          <Button asChild variant="outline" className="w-full gap-2">
            <a href={org.website} target="_blank" rel="noopener noreferrer">
              Visit Website
              <ExternalLink className="w-4 h-4" />
            </a>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Handshake className="w-5 h-5 text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold">Professional Networking & Memberships</h3>
            {providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Build relationships with key organizations in the DD community
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          {selectedProvider && (
            <TabsTrigger value="provider-specific" className="gap-1">
              <Target className="w-4 h-4 hidden sm:block" />
              For You
            </TabsTrigger>
          )}
          <TabsTrigger value="professional" className={cn("gap-1", !selectedProvider && "col-span-1")}>
            <Users className="w-4 h-4 hidden sm:block" />
            Professional
          </TabsTrigger>
          <TabsTrigger value="advocacy" className="gap-1">
            <Heart className="w-4 h-4 hidden sm:block" />
            Advocacy
          </TabsTrigger>
          <TabsTrigger value="training" className="gap-1">
            <GraduationCap className="w-4 h-4 hidden sm:block" />
            Training
          </TabsTrigger>
          <TabsTrigger value="county" className="gap-1">
            <Building2 className="w-4 h-4 hidden sm:block" />
            County
          </TabsTrigger>
        </TabsList>

        {/* Provider-Specific Organizations */}
        {selectedProvider && PROVIDER_NETWORKING_ORGS[selectedProvider] && (
          <TabsContent value="provider-specific" className="mt-4">
            <Card className={cn(providerInfo?.bgColor, "border-2", providerInfo?.borderColor)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {providerInfo && (
                    <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                      {providerInfo.shortLabel}
                    </Badge>
                  )}
                  Recommended Organizations
                </CardTitle>
                <CardDescription>
                  Key organizations and resources specifically for {providerInfo?.shortLabel || "your provider type"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {PROVIDER_NETWORKING_ORGS[selectedProvider].map((org) => (
                    <div 
                      key={org.name}
                      className="p-4 rounded-lg border bg-background hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm">{org.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{org.description}</p>
                          <p className="text-xs mt-2">
                            <span className="font-medium text-primary">Why relevant:</span> {org.relevance}
                          </p>
                        </div>
                        {org.website && (
                          <Button asChild variant="outline" size="sm" className="shrink-0 gap-1">
                            <a href={org.website} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-3 h-3" />
                              Visit
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="professional" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {PROFESSIONAL_ORGS.map(renderOrgCard)}
          </div>
        </TabsContent>

        <TabsContent value="advocacy" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {ADVOCACY_ORGS.map(renderOrgCard)}
          </div>
        </TabsContent>

        <TabsContent value="training" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {TRAINING_ORGS.map(renderOrgCard)}
          </div>
        </TabsContent>

        <TabsContent value="county" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Ohio County Boards of DD
              </CardTitle>
              <CardDescription>
                Build relationships with your local county board. Star your favorites for quick access.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {COUNTY_BOARDS.map((county) => (
                  <div
                    key={county.name}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg border transition-colors",
                      isFavorite(county.name) ? "bg-amber-500/10 border-amber-500/30" : "hover:bg-muted/50"
                    )}
                  >
                    <div className="min-w-0">
                      <a
                        href={county.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-sm hover:text-primary flex items-center gap-1"
                      >
                        {county.name}
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <p className="text-xs text-muted-foreground">{county.city}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        toggleFavorite(county.name);
                        toast.success(isFavorite(county.name) 
                          ? `Removed ${county.name} from favorites`
                          : `Added ${county.name} to favorites`
                        );
                      }}
                      className="shrink-0"
                    >
                      <Star className={cn(
                        "w-4 h-4",
                        isFavorite(county.name) ? "fill-amber-500 text-amber-500" : "text-muted-foreground"
                      )} />
                    </Button>
                  </div>
                ))}
              </div>
              
              {favorites.length > 0 && (
                <div className="mt-4 p-3 bg-amber-500/5 rounded-lg border border-amber-500/20">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    Your Favorite Boards ({favorites.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {favorites.map((name) => (
                      <Badge key={name} variant="secondary">{name}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
