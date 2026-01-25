import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useDemo } from "@/contexts/DemoContext";

export function DemoModeTooltip() {
  const { isDemoMode } = useDemo();

  if (!isDemoMode) return null;

  return (
    <HoverCard openDelay={200}>
      <HoverCardTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <HelpCircle className="h-4 w-4" />
          What am I seeing?
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className="w-80" side="bottom" align="start">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
            <h4 className="font-semibold text-foreground">Demo Mode Active</h4>
          </div>
          
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              You're viewing <span className="font-medium text-foreground">sample data</span> to explore how the app works without affecting your real information.
            </p>
            
            <div className="border-t border-border pt-2 mt-2">
              <p className="font-medium text-foreground mb-1">Demo Mode:</p>
              <ul className="text-muted-foreground space-y-1 text-xs">
                <li>• Pre-loaded sample commitments, events & staff</li>
                <li>• Safe to explore—nothing is saved to your account</li>
                <li>• Perfect for learning the interface</li>
              </ul>
            </div>
            
            <div className="border-t border-border pt-2">
              <p className="font-medium text-foreground mb-1">Real Mode:</p>
              <ul className="text-muted-foreground space-y-1 text-xs">
                <li>• Shows your actual data from your account</li>
                <li>• Changes are saved and synced</li>
                <li>• Requires sign-in for full features</li>
              </ul>
            </div>
          </div>
          
          <p className="text-xs text-muted-foreground italic">
            Toggle demo mode off in the header to see your real data.
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
