import { usePresentation, PRESENTATION_PAGES } from "@/contexts/PresentationContext";
import { Eye, X, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { Badge } from "@/components/ui/badge";

export function PresentationModeBanner() {
  const { isPresentationMode, disablePresentationMode } = usePresentation();
  const navigate = useNavigate();

  const handleExitPresentation = () => {
    disablePresentationMode();
    navigate("/command-center");
  };

  if (!isPresentationMode) return null;

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2">
      <div className="container flex items-center justify-center gap-2 sm:gap-3 text-sm font-medium flex-wrap">
        {/* Live badge with pulsing indicator */}
        <Badge variant="secondary" className="gap-1.5 bg-primary-foreground/20 text-primary-foreground border-0 px-2 py-0.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider">Live</span>
        </Badge>

        <Eye className="h-4 w-4 flex-shrink-0" />
        <span className="hidden sm:inline">
          <strong>Presentation Mode</strong> — Curated pages, data masked
        </span>
        <span className="sm:hidden text-xs">
          <strong>Presenting</strong>
        </span>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <Info className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">{PRESENTATION_PAGES.length} pages</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs">
            <p className="text-xs font-medium mb-1">Presentation includes:</p>
            <ul className="text-xs space-y-0.5">
              {PRESENTATION_PAGES.map(page => (
                <li key={page}>{page}</li>
              ))}
            </ul>
          </TooltipContent>
        </Tooltip>

        {/* Return to Slide Deck button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <SalesDeckGenerator iconOnly />
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>Return to Slide Deck</p>
          </TooltipContent>
        </Tooltip>

        {/* Exit Presentation */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleExitPresentation}
          className="h-6 px-2 text-primary-foreground hover:bg-primary-foreground/20"
        >
          <X className="h-3 w-3 mr-1" />
          <span className="hidden sm:inline">Exit</span>
        </Button>
      </div>
    </div>
  );
}
