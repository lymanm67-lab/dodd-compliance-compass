import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TextToSpeech } from "@/components/TextToSpeech";
import { cn } from "@/lib/utils";
import { getMotivationTip, getRandomEncouragement, MotivationTip } from "@/data/motivationTips";
import { 
  Sparkles, 
  RefreshCw, 
  Heart, 
  Lightbulb, 
  Users, 
  PartyPopper, 
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DailyMotivationProps {
  daysRemaining: number | null;
  className?: string;
}

const categoryIcons: Record<MotivationTip["category"], React.ElementType> = {
  mindset: Lightbulb,
  action: Sparkles,
  team: Users,
  celebration: PartyPopper,
  perspective: Eye,
};

const categoryColors: Record<MotivationTip["category"], string> = {
  mindset: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  action: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  team: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  celebration: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  perspective: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
};

export function DailyMotivation({ daysRemaining, className }: DailyMotivationProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAlternate, setShowAlternate] = useState(false);
  const [alternateMessage, setAlternateMessage] = useState("");

  const motivationTip = useMemo(() => {
    if (daysRemaining === null) return null;
    return getMotivationTip(daysRemaining);
  }, [daysRemaining]);

  const handleGetNewEncouragement = () => {
    setAlternateMessage(getRandomEncouragement());
    setShowAlternate(true);
  };

  const handleShowOriginal = () => {
    setShowAlternate(false);
  };

  if (!motivationTip && daysRemaining === null) {
    return (
      <Card className={cn("border-primary/20 bg-gradient-to-r from-primary/5 to-transparent", className)}>
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Heart className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">Set Your Site Visit Date</p>
              <p className="text-sm text-muted-foreground">
                Add your site visit date to receive daily motivation and guidance!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!motivationTip) return null;

  const CategoryIcon = categoryIcons[motivationTip.category];

  const ttsContent = `${motivationTip.title}. ${motivationTip.message}. Today's tip: ${motivationTip.tip}`;

  return (
    <Card className={cn(
      "border-primary/20 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 transition-all",
      className
    )}>
      <CardContent className="py-4">
        <div className="flex items-start gap-3">
          {/* Emoji Icon */}
          <div className="flex-shrink-0 text-3xl" role="img" aria-label={motivationTip.category}>
            {motivationTip.emoji}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="font-semibold text-foreground">
                {motivationTip.title}
              </h4>
              <Badge 
                variant="outline" 
                className={cn("text-xs", categoryColors[motivationTip.category])}
              >
                <CategoryIcon className="h-3 w-3 mr-1" />
                {motivationTip.category.charAt(0).toUpperCase() + motivationTip.category.slice(1)}
              </Badge>
            </div>

            {/* Message */}
            <p className={cn(
              "text-sm text-foreground/90",
              !isExpanded && "line-clamp-1"
            )}>
              {showAlternate ? alternateMessage : motivationTip.message}
            </p>

            {/* Tip - only when expanded */}
            {isExpanded && !showAlternate && (
              <div className="mt-3 p-2 bg-accent/30 rounded-lg border border-accent/50">
                <div className="flex items-center gap-1.5 text-xs font-medium text-accent-foreground mb-1">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Today's Tip
                </div>
                <p className="text-sm text-muted-foreground">
                  {motivationTip.tip}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <TextToSpeech text={ttsContent} className="h-8 w-8" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleGetNewEncouragement}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>New Encouragement</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isExpanded ? "Collapse" : "Expand"}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Show original button when showing alternate */}
        {showAlternate && (
          <div className="mt-2 flex justify-center">
            <Button
              variant="link"
              size="sm"
              onClick={handleShowOriginal}
              className="text-xs"
            >
              ← Back to today's message
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
