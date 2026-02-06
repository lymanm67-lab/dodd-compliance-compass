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
    <div className="bg-primary text-primary-foreground px-4 py-2">
      <div className="container flex items-center justify-center gap-1.5 sm:gap-2 text-sm font-medium flex-wrap">
        {/* Live badge */}
        <Badge variant="secondary" className="gap-1.5 bg-primary-foreground/20 text-primary-foreground border-0 px-2 py-0.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider">Live</span>
        </Badge>

        <Eye className="h-4 w-4 flex-shrink-0 hidden sm:block" />
        <span className="hidden sm:inline text-xs">
          <strong>Presenting</strong>
        </span>

        <div className="w-px h-4 bg-primary-foreground/30 mx-0.5" />

        {/* Presentation Mode toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Presentation Mode Active</p></TooltipContent>
        </Tooltip>

        {/* Live Polls */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link to="/live-polls">
              <Button variant="ghost" size="icon" className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20">
                <Vote className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent><p>Live Polls</p></TooltipContent>
        </Tooltip>

        {/* Live Preview */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => {
                const route = window.prompt("Enter app route to preview (e.g. /evv, /billing):");
                if (route && route.startsWith("/")) navigate(route);
              }}
            >
              <Monitor className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Live Preview</p></TooltipContent>
        </Tooltip>

        {/* Hide Notes (visual indicator) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20">
              <StickyNote className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Hide Notes (use N key in deck)</p></TooltipContent>
        </Tooltip>

        {/* Expand / Slide Deck */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <SalesDeckGenerator iconOnly />
            </span>
          </TooltipTrigger>
          <TooltipContent><p>Expand Slide Deck</p></TooltipContent>
        </Tooltip>

        {/* Download */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20">
              <Download className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Download Deck</p></TooltipContent>
        </Tooltip>

        <div className="w-px h-4 bg-primary-foreground/30 mx-0.5" />

        {/* Pages info */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20">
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
          className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
