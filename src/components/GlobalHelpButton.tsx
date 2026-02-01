import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { DemoQuickTour } from "@/components/DemoQuickTour";
import { IframeLinkViewer } from "@/components/IframeLinkViewer";
import {
  HelpCircle,
  BookOpen,
  Map,
  MessageCircle,
  Sparkles,
  Camera,
  Headphones,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function GlobalHelpButton() {
  const navigate = useNavigate();
  const { isDemoMode, enableDemoMode } = useDemo();
  const [showQuickTour, setShowQuickTour] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleStartTour = () => {
    setIsOpen(false);
    if (!isDemoMode) {
      enableDemoMode();
    }
    setShowQuickTour(true);
  };

  const handleGoToGuide = () => {
    setIsOpen(false);
    navigate("/user-guide");
  };

  const handleTakeSnapshot = () => {
    setIsOpen(false);
    navigate("/snapshot");
  };

  const handleGoToTraining = () => {
    setIsOpen(false);
    navigate("/demo-training");
  };

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "fixed bottom-20 right-4 z-40 h-12 w-12 rounded-full shadow-lg",
                  "bg-primary text-primary-foreground hover:bg-primary/90",
                  "border-2 border-primary-foreground/20"
                )}
              >
                <HelpCircle className="h-6 w-6" />
                <span className="sr-only">Help</span>
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Help & Support</p>
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end" className="w-56" side="top">
          <DropdownMenuItem onClick={handleStartTour} className="gap-2 cursor-pointer">
            <Map className="h-4 w-4 text-primary" />
            <div className="flex-1">
              <p className="font-medium">Guided Tour</p>
              <p className="text-xs text-muted-foreground">Step-by-step feature walkthrough</p>
            </div>
            <Sparkles className="h-3 w-3 text-accent" />
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={handleGoToGuide} className="gap-2 cursor-pointer">
            <BookOpen className="h-4 w-4 text-primary" />
            <div className="flex-1">
              <p className="font-medium">User Guide</p>
              <p className="text-xs text-muted-foreground">Full documentation</p>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleGoToTraining} className="gap-2 cursor-pointer">
            <MessageCircle className="h-4 w-4 text-primary" />
            <div className="flex-1">
              <p className="font-medium">App Training</p>
              <p className="text-xs text-muted-foreground">Learn how to use features</p>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleTakeSnapshot} className="gap-2 cursor-pointer">
            <Camera className="h-4 w-4 text-amber-600" />
            <div className="flex-1">
              <p className="font-medium">Take Snapshot</p>
              <p className="text-xs text-muted-foreground">Quick compliance check</p>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <IframeLinkViewer
            url="https://focuseddrivencompliance.com/contact"
            title="Contact Support"
            description="Get personalized help from Focused Driven Compliance"
            showExternalLink={false}
          >
            <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="gap-2 cursor-pointer">
              <Headphones className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium">Contact Support</p>
                <p className="text-xs text-muted-foreground">Get personalized help</p>
              </div>
            </DropdownMenuItem>
          </IframeLinkViewer>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Demo Quick Tour */}
      {showQuickTour && (
        <DemoQuickTour 
          onComplete={() => setShowQuickTour(false)}
          onClose={() => setShowQuickTour(false)}
        />
      )}
    </>
  );
}
