import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Users,
  Handshake,
  Phone,
  Building2,
  Heart,
  MessageCircle,
  Target,
  TrendingUp,
  Star,
  ChevronDown,
  CheckCircle2,
  Lightbulb,
  Volume2,
  VolumeX,
  UserPlus,
  RefreshCw
} from "lucide-react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

interface ClientAcquisitionSectionProps {
  mode: "starting" | "sustaining";
}

const STARTING_STRATEGIES = [
  {
    id: "ssa-relationships",
    title: "Build SSA Relationships",
    icon: Handshake,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    description: "Service & Support Administrators are your primary referral source",
    tips: [
      "Introduce yourself to SSAs at your target County Boards",
      "Attend provider meetings and DD community events",
      "Share your agency's unique capabilities and specializations",
      "Ask what service gaps exist in their county",
      "Follow up professionally after initial introductions"
    ]
  },
  {
    id: "county-boards",
    title: "County Board Partnerships",
    icon: Building2,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    description: "County Boards coordinate services and maintain provider networks",
    tips: [
      "Register on County Board provider directories",
      "Attend County Board open houses and training events",
      "Understand each county's enrollment and referral processes",
      "Build relationships with intake coordinators",
      "Offer to present at family/guardian meetings"
    ]
  },
  {
    id: "referral-networks",
    title: "Develop Referral Networks",
    icon: Users,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    description: "Multiple referral sources create steady client flow",
    tips: [
      "Connect with hospital discharge planners",
      "Build relationships with school transition coordinators",
      "Network with other providers (they may have waitlists)",
      "Join local DD advocacy organizations",
      "Connect with family support groups"
    ]
  },
  {
    id: "first-impressions",
    title: "First Impressions Matter",
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    description: "Your reputation starts with your first interaction",
    tips: [
      "Respond to inquiries within 24 hours",
      "Be prepared with clear service descriptions and rates",
      "Have professional intake materials ready",
      "Conduct thorough initial assessments",
      "Set realistic expectations from day one"
    ]
  }
];

const SUSTAINING_STRATEGIES = [
  {
    id: "client-satisfaction",
    title: "Client & Family Satisfaction",
    icon: Heart,
    color: "text-rose-500",
    bgColor: "bg-rose-500/10",
    description: "Happy clients are your best marketing",
    tips: [
      "Conduct regular satisfaction surveys (quarterly minimum)",
      "Address concerns promptly and document resolutions",
      "Celebrate individual achievements and milestones",
      "Maintain open communication with families/guardians",
      "Ask satisfied families for referrals"
    ]
  },
  {
    id: "retention-tactics",
    title: "Retention Best Practices",
    icon: RefreshCw,
    color: "text-teal-500",
    bgColor: "bg-teal-500/10",
    description: "Keeping clients costs less than finding new ones",
    tips: [
      "Ensure ISP goals align with individual preferences",
      "Provide consistent, reliable staff assignments when possible",
      "Proactively address service quality issues",
      "Maintain excellent documentation and communication",
      "Adapt services as individual needs change"
    ]
  },
  {
    id: "referral-cultivation",
    title: "Referral Cultivation",
    icon: TrendingUp,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    description: "Systematic approach to growing referrals",
    tips: [
      "Maintain relationships with SSAs even after initial referral",
      "Send thank-you notes to referral sources",
      "Share success stories (with appropriate consent)",
      "Offer to mentor new providers (builds reputation)",
      "Participate in provider quality initiatives"
    ]
  },
  {
    id: "marketing-established",
    title: "Marketing for Established Agencies",
    icon: Target,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    description: "Strategic marketing to maintain visibility",
    tips: [
      "Maintain updated website with services and contact info",
      "Highlight specializations (behavioral, medical, etc.)",
      "Share testimonials (with permission)",
      "Present at conferences and community events",
      "Build a professional social media presence"
    ]
  },
  {
    id: "waitlist-management",
    title: "Waitlist Management",
    icon: UserPlus,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    description: "Turn demand into future growth",
    tips: [
      "Maintain an organized waitlist with contact info",
      "Communicate regularly with waitlisted families",
      "Provide realistic timeline expectations",
      "Prioritize based on urgency and fit",
      "Plan capacity expansion when waitlist grows"
    ]
  }
];

const TTS_SCRIPTS = {
  starting: `Building your client base is essential when starting a DD agency. Clients are the lifeblood of your business. Focus on four key areas: First, build relationships with Service and Support Administrators. They coordinate services and make referrals. Second, establish County Board partnerships by registering on provider directories and attending community events. Third, develop referral networks with hospitals, schools, and other providers. Finally, make great first impressions by responding quickly and setting realistic expectations.`,
  sustaining: `Getting and retaining clients is critical for sustaining your agency. Focus on client satisfaction through regular surveys and prompt issue resolution. Implement retention best practices like consistent staffing and adapting to changing needs. Cultivate referrals by maintaining SSA relationships and sharing success stories. Market your established agency through your website and community presence. Finally, manage your waitlist strategically to plan for growth.`
};

export function ClientAcquisitionSection({ mode }: ClientAcquisitionSectionProps) {
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [isSpeaking, setIsSpeaking] = useState(false);

  const strategies = mode === "starting" ? STARTING_STRATEGIES : SUSTAINING_STRATEGIES;
  const title = mode === "starting" ? "Building Your Client Base" : "Getting & Retaining Clients";
  const description = mode === "starting" 
    ? "Clients are the lifeblood of your agency—build your referral network from day one"
    : "Strategies to grow your client base and maintain strong relationships";

  const toggleCard = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleTTS = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPTS[mode]);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 30000);
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                {title}
                <Badge variant="secondary" className="text-xs">Essential</Badge>
              </CardTitle>
              <CardDescription className="mt-1">{description}</CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleTTS}
            className="shrink-0"
          >
            {isSpeaking ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Message */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm text-amber-700 dark:text-amber-400">
              Remember: Clients are the Lifeblood of Your Agency
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === "starting" 
                ? "Start building relationships before you're certified—SSAs need to know you exist before they can refer."
                : "A strong retention rate (90%+) is more valuable than constantly chasing new referrals."}
            </p>
          </div>
        </div>

        {/* Strategy Cards */}
        <div className="grid gap-3">
          {strategies.map((strategy) => {
            const Icon = strategy.icon;
            const isExpanded = expandedCards.has(strategy.id);
            
            return (
              <Collapsible
                key={strategy.id}
                open={isExpanded}
                onOpenChange={() => toggleCard(strategy.id)}
              >
                <CollapsibleTrigger asChild>
                  <button className={cn(
                    "w-full text-left p-4 rounded-lg border transition-all",
                    isExpanded 
                      ? "border-primary/40 bg-primary/5" 
                      : "border-border hover:border-primary/30 hover:bg-muted/50"
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", strategy.bgColor)}>
                          <Icon className={cn("h-4 w-4", strategy.color)} />
                        </div>
                        <div>
                          <h4 className="font-medium">{strategy.title}</h4>
                          <p className="text-sm text-muted-foreground">{strategy.description}</p>
                        </div>
                      </div>
                      <ChevronDown className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform",
                        isExpanded && "rotate-180"
                      )} />
                    </div>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-4 pb-4"
                      >
                        <div className="mt-3 ml-11 space-y-2">
                          {strategy.tips.map((tip, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span className="text-sm">{tip}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
