import { useState } from "react";
import { 
  Home, Building, Heart, User, Briefcase, Shield, Stethoscope, Car, Sun, Wallet,
  ChevronDown, ChevronUp, Info, Network
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PROVIDER_ECOSYSTEM = [
  {
    category: "Core DD Residential",
    color: "hsl(221,83%,53%)",
    description: "Primary DODD-certified residential services",
    providers: [
      { id: "group-home", name: "Group Homes", icon: Home, short: "Residential care for 4-8 individuals" },
      { id: "icf", name: "ICF", icon: Building, short: "Intensive medical/behavioral care" },
      { id: "shared-living", name: "Shared Living", icon: Heart, short: "Family-based host home care" },
    ]
  },
  {
    category: "DD Support Services",
    color: "hsl(280,65%,60%)",
    description: "Non-residential DODD support",
    providers: [
      { id: "independent", name: "Independent Provider", icon: User, short: "Direct 1:1 community support" },
      { id: "agency", name: "Agency Provider", icon: Briefcase, short: "Community employment & day services" },
      { id: "youth-housing", name: "Youth Housing (QRTP)", icon: Shield, short: "Transition-age youth residential" },
    ]
  },
  {
    category: "Complementary HCBS",
    color: "hsl(45,93%,47%)",
    description: "Services that support DD individuals but operate under different funding/licensing",
    providers: [
      { id: "home-health", name: "Home Health", icon: Stethoscope, short: "Skilled nursing & therapy in home" },
      { id: "medical-transport", name: "Medical Transport (NEMT)", icon: Car, short: "Medicaid transportation to appointments" },
      { id: "adult-day", name: "Adult Day Services", icon: Sun, short: "Structured daytime programming" },
      { id: "money-manager", name: "Money Manager", icon: Wallet, short: "Rep Payee & financial support" },
    ]
  }
];

export function HCBSEcosystemExplainer() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
      <CardContent className="p-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Network className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm sm:text-base">How These 10 Services Support the DD Ecosystem</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Understanding how DODD, Medicaid HCBS, and complementary services work together
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="shrink-0">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </button>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            {/* Quick Summary */}
            <div className="p-3 rounded-lg bg-muted/50 border">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Individuals with developmental disabilities often need multiple services.</strong> A person in a Group Home may also need Home Health nursing, NEMT for medical appointments, Adult Day programming, and a Money Manager for their benefits. These 10 provider types form a comprehensive support ecosystem.
                </p>
              </div>
            </div>

            {/* Service Categories */}
            <div className="space-y-3">
              {PROVIDER_ECOSYSTEM.map((category) => (
                <div key={category.category} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full shrink-0" 
                      style={{ backgroundColor: category.color }}
                    />
                    <h4 className="font-medium text-sm">{category.category}</h4>
                    <span className="text-xs text-muted-foreground">— {category.description}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pl-5">
                    {category.providers.map((provider) => (
                      <div 
                        key={provider.id}
                        className="flex items-center gap-2 p-2 rounded-lg border bg-card text-xs"
                      >
                        <provider.icon 
                          className="h-4 w-4 shrink-0" 
                          style={{ color: category.color }} 
                        />
                        <div className="min-w-0">
                          <span className="font-medium block truncate">{provider.name}</span>
                          <span className="text-muted-foreground text-[10px] block truncate">{provider.short}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Connection Examples */}
            <div className="p-3 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                Real-World Example
              </h4>
              <p className="text-xs text-muted-foreground">
                <strong>Sarah</strong> lives in a <Badge variant="outline" className="text-[10px] mx-1">Group Home</Badge> 
                receives skilled nursing from a <Badge variant="outline" className="text-[10px] mx-1">Home Health</Badge> provider, 
                attends an <Badge variant="outline" className="text-[10px] mx-1">Adult Day</Badge> program for vocational training, 
                uses <Badge variant="outline" className="text-[10px] mx-1">NEMT</Badge> for doctor visits, and has a 
                <Badge variant="outline" className="text-[10px] mx-1">Money Manager</Badge> as her Representative Payee. 
                Five different providers work together to support her independence.
              </p>
            </div>

            {/* Key Takeaway */}
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <CheckMark className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
              <span>
                <strong className="text-foreground">Why this matters:</strong> Whether you're starting a DODD-certified residential program or a complementary HCBS service, you're part of a larger support network. Understanding these connections helps with referrals, partnerships, and comprehensive person-centered care.
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CheckMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
