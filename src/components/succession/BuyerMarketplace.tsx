import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Building2, DollarSign, Star, MapPin, 
  Mail, Phone, ExternalLink, Search, Filter 
} from "lucide-react";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";

interface Buyer {
  id: string;
  name: string;
  type: "Private Equity" | "Strategic Acquirer" | "Individual" | "Family Office";
  targetSize: string;
  geography: string[];
  services: string[];
  matchScore: number;
  contact: {
    email?: string;
    phone?: string;
    website?: string;
  };
  notes: string;
}

interface Broker {
  name: string;
  specialty: string;
  website: string;
  fee: string;
}

const SAMPLE_BUYERS: Buyer[] = [
  {
    id: "1",
    name: "Midwest Care Partners",
    type: "Strategic Acquirer",
    targetSize: "$500K - $2M revenue",
    geography: ["Ohio", "Indiana", "Kentucky"],
    services: ["Residential", "Day Services", "Employment"],
    matchScore: 92,
    contact: { website: "#" },
    notes: "Looking to expand I/DD portfolio in Ohio. Prefer agencies with stable census and trained staff.",
  },
  {
    id: "2",
    name: "Cardinal Health Holdings",
    type: "Private Equity",
    targetSize: "$1M - $5M revenue",
    geography: ["Ohio", "Pennsylvania", "Michigan"],
    services: ["All services"],
    matchScore: 78,
    contact: { website: "#" },
    notes: "Roll-up strategy focused on healthcare services. Professional management team in place.",
  },
  {
    id: "3",
    name: "Smith Family Investments",
    type: "Family Office",
    targetSize: "$250K - $1M revenue",
    geography: ["Central Ohio"],
    services: ["Homemaker", "Respite"],
    matchScore: 85,
    contact: { website: "#" },
    notes: "Family with I/DD background looking for owner-operated agencies with growth potential.",
  },
  {
    id: "4",
    name: "John & Sarah Mitchell",
    type: "Individual",
    targetSize: "$100K - $500K revenue",
    geography: ["Franklin County", "Delaware County"],
    services: ["Homemaker/Personal Care"],
    matchScore: 71,
    contact: { website: "#" },
    notes: "Former DSP supervisors seeking to purchase and operate small agency.",
  },
];

const BROKERS: Broker[] = [
  {
    name: "Healthcare M&A Advisors",
    specialty: "I/DD, Behavioral Health",
    website: "#",
    fee: "8-12% of transaction",
  },
  {
    name: "Sunbelt Business Brokers",
    specialty: "Healthcare Services",
    website: "https://www.sunbeltnetwork.com",
    fee: "10-12% of transaction",
  },
  {
    name: "Murphy Business Sales",
    specialty: "Healthcare, Home Care",
    website: "https://www.murphybusiness.com",
    fee: "8-15% of transaction",
  },
];

export function BuyerMarketplace() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("buyer_marketplace");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string | null>(null);

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="enterprise"
        featureName="Buyer Matching Marketplace"
        featureDescription="Access our curated database of qualified buyers actively seeking Ohio I/DD agencies, plus M&A broker directory."
        variant="card"
      />
    );
  }

  const filteredBuyers = SAMPLE_BUYERS.filter(buyer => {
    const matchesSearch = searchTerm === "" || 
      buyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      buyer.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || buyer.type === filterType;
    return matchesSearch && matchesType;
  });

  const buyerTypes = [...new Set(SAMPLE_BUYERS.map(b => b.type))];

  return (
    <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5 text-emerald-600" />
          Buyer Matching Marketplace
          <Badge variant="secondary" className="ml-2">Enterprise</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Connect with qualified buyers actively seeking Ohio I/DD agencies
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="buyers" className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-2">
            <TabsTrigger value="buyers" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px]">Buyers</TabsTrigger>
            <TabsTrigger value="brokers" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px]">M&A Brokers</TabsTrigger>
          </TabsList>

          <TabsContent value="buyers" className="space-y-4">
            {/* Search & Filter */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search buyers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant={filterType === null ? "default" : "outline"}
                  onClick={() => setFilterType(null)}
                >
                  All
                </Button>
                {buyerTypes.map(type => (
                  <Button
                    key={type}
                    size="sm"
                    variant={filterType === type ? "default" : "outline"}
                    onClick={() => setFilterType(type)}
                    className="text-xs"
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {/* Buyer List */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {filteredBuyers.map((buyer) => (
                <div 
                  key={buyer.id}
                  className="border rounded-lg p-4 bg-card hover:border-emerald-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{buyer.name}</span>
                        <Badge variant="outline">{buyer.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {buyer.targetSize}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded">
                      <Star className="h-4 w-4 text-emerald-600 fill-emerald-600" />
                      <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        {buyer.matchScore}% Match
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> Geography
                      </span>
                      <p className="font-medium">{buyer.geography.join(", ")}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Building2 className="h-3 w-3" /> Services
                      </span>
                      <p className="font-medium">{buyer.services.join(", ")}</p>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">{buyer.notes}</p>

                  <div className="flex justify-end">
                    <Button size="sm" className="gap-1">
                      <Mail className="h-4 w-4" /> Request Introduction
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground italic text-center">
              Note: Buyer introductions require a signed NDA. Contact support for details.
            </p>
          </TabsContent>

          <TabsContent value="brokers" className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                <strong>Why use a broker?</strong> M&A brokers help you achieve 15-30% higher sale prices, 
                handle negotiations, and protect confidentiality during the sale process.
              </p>
            </div>

            <div className="space-y-3">
              {BROKERS.map((broker, idx) => (
                <div 
                  key={idx}
                  className="border rounded-lg p-4 bg-card"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{broker.name}</p>
                      <p className="text-sm text-muted-foreground">{broker.specialty}</p>
                    </div>
                    <a 
                      href={broker.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{broker.fee}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
