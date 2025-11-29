import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Share2, 
  Copy, 
  Check, 
  Twitter,
  Facebook,
  Linkedin,
  Trophy,
  Target,
  Sparkles,
  TrendingUp,
  Award,
  PartyPopper
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";

export type MilestoneType = 
  | "first_commitment" 
  | "commitment_completed"
  | "transformation_25" 
  | "transformation_50" 
  | "transformation_75" 
  | "transformation_100"
  | "site_prep_complete"
  | "passed_visit";

interface MilestoneConfig {
  icon: typeof Trophy;
  title: string;
  message: string;
  hashtags: string[];
  color: string;
  bgGradient: string;
  emoji: string;
}

const milestoneConfigs: Record<MilestoneType, MilestoneConfig> = {
  first_commitment: {
    icon: Target,
    title: "First I WILL Commitment!",
    message: "I just made my first I WILL commitment! Breaking free from the I CAN'T cycle and stepping into intentional leadership.",
    hashtags: ["IWILL", "LeadershipGrowth", "ComplianceExcellence"],
    color: "text-blue-500",
    bgGradient: "from-blue-500/20 to-indigo-500/20",
    emoji: "🎯"
  },
  commitment_completed: {
    icon: Award,
    title: "Commitment Achieved!",
    message: "I completed an I WILL commitment! Transforming intentions into actions, one step at a time.",
    hashtags: ["IWILL", "GoalAchieved", "ActionTaker"],
    color: "text-green-500",
    bgGradient: "from-green-500/20 to-emerald-500/20",
    emoji: "✅"
  },
  transformation_25: {
    icon: TrendingUp,
    title: "25% Transformation!",
    message: "I'm 25% through my I CAN'T to I WILL transformation journey! The mindset shift is real.",
    hashtags: ["IWILL", "MindsetShift", "Progress"],
    color: "text-amber-500",
    bgGradient: "from-amber-500/20 to-orange-500/20",
    emoji: "🌱"
  },
  transformation_50: {
    icon: Sparkles,
    title: "Halfway There!",
    message: "50% through my transformation from I CAN'T to I WILL! Halfway to compliance excellence.",
    hashtags: ["IWILL", "HalfwayThere", "TransformationJourney"],
    color: "text-purple-500",
    bgGradient: "from-purple-500/20 to-violet-500/20",
    emoji: "⭐"
  },
  transformation_75: {
    icon: Trophy,
    title: "75% Transformation!",
    message: "I'm 75% through my I CAN'T to I WILL transformation! Almost there - excellence is within reach.",
    hashtags: ["IWILL", "AlmostThere", "Excellence"],
    color: "text-pink-500",
    bgGradient: "from-pink-500/20 to-rose-500/20",
    emoji: "🔥"
  },
  transformation_100: {
    icon: PartyPopper,
    title: "Full Transformation!",
    message: "I've completed my I CAN'T to I WILL transformation! From stuck patterns to intentional leadership.",
    hashtags: ["IWILL", "Transformed", "ComplianceChampion"],
    color: "text-[hsl(var(--traffic-green))]",
    bgGradient: "from-emerald-500/20 to-green-500/20",
    emoji: "🏆"
  },
  site_prep_complete: {
    icon: Award,
    title: "Site Prep Complete!",
    message: "100% ready for my site visit! Completed all preparation items with the Compliance Compass App.",
    hashtags: ["AuditReady", "SitePrep", "ComplianceExcellence"],
    color: "text-teal-500",
    bgGradient: "from-teal-500/20 to-cyan-500/20",
    emoji: "📋"
  },
  passed_visit: {
    icon: Trophy,
    title: "Passed Site Visit!",
    message: "Successfully passed my site visit! Preparation and intentional leadership made the difference.",
    hashtags: ["Success", "CompliancePassed", "IWILL"],
    color: "text-[hsl(var(--traffic-green))]",
    bgGradient: "from-green-500/20 to-emerald-500/20",
    emoji: "🎉"
  }
};

interface TransformationMilestoneShareProps {
  milestone: MilestoneType;
  customMessage?: string;
  trigger?: React.ReactNode;
  onShare?: () => void;
  showConfetti?: boolean;
}

export function TransformationMilestoneShare({ 
  milestone,
  customMessage,
  trigger,
  onShare,
  showConfetti = true
}: TransformationMilestoneShareProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  
  const config = milestoneConfigs[milestone];
  const Icon = config.icon;
  const appUrl = "https://compliancecompassapp.com";
  const shareMessage = customMessage || config.message;
  const hashtagString = config.hashtags.map(tag => `#${tag}`).join(" ");
  const fullMessage = `${config.emoji} ${shareMessage}\n\n${hashtagString}\n\nTry the Compliance Compass App: ${appUrl}`;

  const triggerConfetti = () => {
    if (showConfetti) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899']
      });
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      triggerConfetti();
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      toast.success("Message copied!");
      setTimeout(() => setCopied(false), 2000);
      onShare?.();
    } catch {
      toast.error("Failed to copy");
    }
  };

  const shareViaTwitter = () => {
    const text = encodeURIComponent(`${config.emoji} ${shareMessage}`);
    const hashtags = encodeURIComponent(config.hashtags.join(","));
    window.open(`https://twitter.com/intent/tweet?text=${text}&hashtags=${hashtags}&url=${encodeURIComponent(appUrl)}`, "_blank");
    onShare?.();
  };

  const shareViaFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encodeURIComponent(fullMessage)}`, "_blank");
    onShare?.();
  };

  const shareViaLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`, "_blank");
    onShare?.();
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: config.title,
          text: shareMessage,
          url: appUrl
        });
        onShare?.();
      } catch (err) {
        // User cancelled or error
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share Achievement
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-accent" />
            Share Your Achievement
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Achievement Card Preview */}
          <div className={cn(
            "rounded-xl p-6 bg-gradient-to-br border text-center",
            config.bgGradient
          )}>
            <div className={cn(
              "w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-card shadow-lg",
              config.color
            )}>
              <Icon className="h-8 w-8" />
            </div>
            <Badge className="mb-2" variant="secondary">
              {config.emoji} Milestone Achieved
            </Badge>
            <h3 className="text-lg font-bold text-foreground mb-2">{config.title}</h3>
            <p className="text-sm text-muted-foreground">{shareMessage}</p>
            <div className="flex flex-wrap justify-center gap-1 mt-3">
              {config.hashtags.map(tag => (
                <Badge key={tag} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Share Buttons */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Share on Social Media</label>
            <div className="grid grid-cols-4 gap-2">
              <Button
                variant="outline"
                size="lg"
                onClick={shareViaTwitter}
                className="flex-col h-auto py-3 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] hover:border-[#1DA1F2]"
              >
                <Twitter className="h-5 w-5 mb-1" />
                <span className="text-xs">X</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={shareViaFacebook}
                className="flex-col h-auto py-3 hover:bg-[#4267B2]/10 hover:text-[#4267B2] hover:border-[#4267B2]"
              >
                <Facebook className="h-5 w-5 mb-1" />
                <span className="text-xs">Facebook</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={shareViaLinkedIn}
                className="flex-col h-auto py-3 hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] hover:border-[#0A66C2]"
              >
                <Linkedin className="h-5 w-5 mb-1" />
                <span className="text-xs">LinkedIn</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={copyToClipboard}
                className="flex-col h-auto py-3"
              >
                {copied ? <Check className="h-5 w-5 mb-1 text-green-500" /> : <Copy className="h-5 w-5 mb-1" />}
                <span className="text-xs">{copied ? "Copied!" : "Copy"}</span>
              </Button>
            </div>
          </div>

          {/* Native Share (Mobile) */}
          {typeof navigator !== "undefined" && navigator.share && (
            <Button 
              onClick={nativeShare} 
              className="w-full gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              <Share2 className="h-4 w-4" />
              Share via Device
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Utility hook to check for milestone achievements
export function useTransformationMilestones(
  activeCommitments: number,
  completedCommitments: number
) {
  const totalCommitments = activeCommitments + completedCommitments;
  const progress = totalCommitments > 0 
    ? Math.round((completedCommitments / totalCommitments) * 100) 
    : 0;

  const getMilestoneForProgress = (): MilestoneType | null => {
    if (progress >= 100) return "transformation_100";
    if (progress >= 75) return "transformation_75";
    if (progress >= 50) return "transformation_50";
    if (progress >= 25) return "transformation_25";
    return null;
  };

  return {
    progress,
    currentMilestone: getMilestoneForProgress(),
    hasFirstCommitment: totalCommitments > 0,
    hasCompletedCommitment: completedCommitments > 0
  };
}