import { usePresentation, PRESENTATION_PAGES } from "@/contexts/PresentationContext";
import { Eye, X, Info, Vote, Monitor, StickyNote, Maximize2, Download } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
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
    <div className="bg-primary text-primary-foreground px-2 sm:px-4 py-1.5">
      <div className="flex items-center justify-center gap-1 text-sm font-medium overflow-x-auto scrollbar-hide">
        {/* Live badge */}
        <Badge variant="secondary" className="gap-1 bg-primary-foreground/20 text-primary-foreground border-0 px-1.5 py-0.5 flex-shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
          </span>
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Live</span>
        </Badge>

        <div className="w-px h-4 bg-primary-foreground/30 flex-shrink-0" />

        {/* Presentation Mode toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Presentation Mode Active</p></TooltipContent>
        </Tooltip>

        {/* Live Polls */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link to="/live-polls">
              <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
                <Vote className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Live Polls</p></TooltipContent>
        </Tooltip>

        {/* Live Preview */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => {
                const route = window.prompt("Enter app route to preview (e.g. /evv, /billing):");
                if (route && route.startsWith("/")) navigate(route);
              }}
            >
              <Monitor className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Live Preview</p></TooltipContent>
        </Tooltip>

        {/* Hide Notes */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
              <StickyNote className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Hide Notes (use N key in deck)</p></TooltipContent>
        </Tooltip>

        {/* Expand / Slide Deck */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex-shrink-0">
              <SalesDeckGenerator iconOnly />
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Expand Slide Deck</p></TooltipContent>
        </Tooltip>

        {/* Download */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
              <Download className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Download Deck</p></TooltipContent>
        </Tooltip>

        <div className="w-px h-4 bg-primary-foreground/30 flex-shrink-0" />

        {/* Pages info */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
              <Info className="h-3.5 w-3.5" />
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

        {/* Exit */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleExitPresentation}
          className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
