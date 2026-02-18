import { usePresentation, PRESENTATION_PAGES } from "@/contexts/PresentationContext";
import { Eye, X, Info, Vote, Monitor, StickyNote, Maximize2, Download, Share2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { ShareAppPages } from "@/components/present/ShareAppPages";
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
    <div className="bg-primary text-primary-foreground px-2 sm:px-4 py-1.5 sales-deck-open-hide">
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
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20">
                  <Monitor className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p>Live Preview</p></TooltipContent>
          </Tooltip>
          <DropdownMenuContent side="bottom" align="center" className="z-50 max-h-72 overflow-y-auto w-56 bg-popover">
            <DropdownMenuLabel className="text-xs font-semibold">Navigate to Page</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {[
              { label: "Command Center", route: "/command-center" },
              { label: "Get Started", route: "/get-started" },
              { label: "Training", route: "/training" },
              { label: "Agency Startup", route: "/agency-startup" },
              { label: "Site Prep", route: "/site-prep" },
              { label: "EVV System", route: "/evv" },
              { label: "Billing", route: "/billing" },
              { label: "EHR Records", route: "/ehr" },
              { label: "Compliance", route: "/compliance" },
              { label: "Documents", route: "/documents" },
              { label: "Staff Management", route: "/staff" },
              { label: "DSP Survey", route: "/dsp-survey" },
              { label: "Consultant Hub", route: "/consultant" },
              { label: "Live Polls", route: "/live-polls" },
            ].map((item) => (
              <DropdownMenuItem
                key={item.route}
                onClick={() => navigate(item.route)}
                className="cursor-pointer text-sm"
              >
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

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

        {/* Share App Pages */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex-shrink-0">
              <ShareAppPages />
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>Share App Pages</p></TooltipContent>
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
