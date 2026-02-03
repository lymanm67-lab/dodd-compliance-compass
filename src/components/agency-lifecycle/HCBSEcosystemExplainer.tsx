import { useState } from "react";
import { 
  Home, Building, Heart, User, Briefcase, Shield, Stethoscope, Car, Sun, Wallet,
  ChevronDown, ChevronUp, Info, Network, Play, Pause, Square, Rocket, RefreshCw, LogOut
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, addNaturalPauses, stopSpeaking } from "@/lib/speechUtils";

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

const TTS_CONTENT = `
How These 10 Services Support the DD Ecosystem, and Why This App is Essential.

Individuals with developmental disabilities often need multiple services. A person in a Group Home may also need Home Health nursing, non-emergency medical transportation for appointments, Adult Day programming, and a Money Manager for their benefits. These 10 provider types form a comprehensive support ecosystem.

The three service categories include: Core DD Residential services like Group Homes, ICFs, and Shared Living. DD Support Services including Independent Providers, Agency Providers, and Youth Housing. And Complementary HCBS services such as Home Health, Medical Transport, Adult Day Services, and Money Management.

Why This App is Your Essential Guide:

Starting Your Agency: Navigate licensing requirements, calculate startup costs, identify funding sources, and build your client base from day one. Our step-by-step guidance helps you avoid costly mistakes.

Sustaining Your Agency: Master compliance, optimize billing, retain clients, and manage financial health. From daily operations to annual audits, we keep you on track.

Exiting with Legacy: When it's time to transition, our succession planning tools help you value your business, find qualified buyers, and protect the individuals you serve.

Real World Example: Sarah lives in a Group Home, receives skilled nursing from a Home Health provider, attends an Adult Day program for vocational training, uses non-emergency medical transportation for doctor visits, and has a Money Manager as her Representative Payee. Five different providers work together to support her independence.

The Bottom Line: Whether you're launching a DODD-certified residential program or a complementary HCBS service, this app guides you through every stage—from your first licensing application to your final handoff. You're never alone in building, running, or transitioning your agency.
`;

export function HCBSEcosystemExplainer() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const handlePlay = () => {
    if (isPaused && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
    } else {
      stopSpeaking();
      const utterance = createNaturalUtterance(addNaturalPauses(TTS_CONTENT));
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      setIsPaused(false);
    }
  };

  const handlePause = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsSpeaking(false);
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setIsSpeaking(false);
    setIsPaused(false);
  };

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
              <h3 className="font-semibold text-sm sm:text-base">The DD Ecosystem & Your Agency Lifecycle</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                How 10 services work together—and how this app guides you from startup to succession
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="shrink-0">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </button>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            {/* TTS Controls */}
            <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border">
              <span className="text-xs text-muted-foreground mr-2">Listen:</span>
              <Button
                variant={isSpeaking ? "default" : "outline"}
                size="icon"
                className="h-8 w-8"
                onClick={handlePlay}
                disabled={isSpeaking}
              >
                <Play className="h-4 w-4" />
              </Button>
              <Button
                variant={isPaused ? "default" : "outline"}
                size="icon"
                className="h-8 w-8"
                onClick={handlePause}
                disabled={!isSpeaking}
              >
                <Pause className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={handleStop}
                disabled={!isSpeaking && !isPaused}
              >
                <Square className="h-4 w-4" />
              </Button>
              {(isSpeaking || isPaused) && (
                <span className="text-xs text-muted-foreground ml-2">
                  {isSpeaking ? "Playing..." : "Paused"}
                </span>
              )}
            </div>

            {/* Quick Summary */}
            <div className="p-3 rounded-lg bg-muted/50 border">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Individuals with developmental disabilities often need multiple services.</strong> A person in a Group Home may also need Home Health nursing, NEMT for medical appointments, Adult Day programming, and a Money Manager for their benefits. These 10 provider types form a comprehensive support ecosystem.
                </p>
              </div>
            </div>

            {/* Service Categories - Matching ProviderSelector pill layout */}
            <div className="space-y-4">
              {PROVIDER_ECOSYSTEM.map((category) => (
                <div key={category.category} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full shrink-0" 
                      style={{ backgroundColor: category.color }}
                    />
                    <h4 className="font-medium text-sm">{category.category}</h4>
                    <span className="text-xs text-muted-foreground hidden sm:inline">— {category.description}</span>
                  </div>
                  <div className="inline-flex flex-wrap gap-1.5 items-center justify-start rounded-md bg-muted p-1 ml-5">
                    {category.providers.map((provider) => (
                      <div 
                        key={provider.id}
                        className="text-[9px] sm:text-[10px] md:text-xs px-2 py-1.5 flex items-center gap-1 whitespace-nowrap rounded-sm bg-background shadow-sm"
                      >
                        <provider.icon 
                          className="h-3 w-3 shrink-0" 
                          style={{ color: category.color }} 
                        />
                        <span className="truncate max-w-[80px] sm:max-w-none">{provider.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Why This App Section */}
            <div className="p-4 rounded-lg border-2 border-primary/30 bg-primary/5">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Network className="h-4 w-4 text-primary" />
                Why This App is Your Essential Guide
              </h4>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="p-3 rounded-lg bg-background border">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
                      <Rocket className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-medium text-sm">Starting</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Navigate licensing, calculate startup costs, identify funding, and build your client base from day one.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-background border">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30">
                      <RefreshCw className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-medium text-sm">Sustaining</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Master compliance, optimize billing, retain clients, and manage financial health through every operational cycle.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-background border">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30">
                      <LogOut className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <span className="font-medium text-sm">Succession</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Value your business, find qualified buyers, and protect the individuals you serve when it's time to transition.
                  </p>
                </div>
              </div>
            </div>

            {/* Connection Examples */}
            <div className="p-3 rounded-lg border-2 border-dashed border-accent/50 bg-accent/5">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Heart className="h-4 w-4 text-accent-foreground" />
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
                <strong className="text-foreground">The Bottom Line:</strong> Whether you're launching a DODD-certified residential program or a complementary HCBS service, this app guides you through every stage—from your first licensing application to your final handoff. You're never alone in building, running, or transitioning your agency.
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
