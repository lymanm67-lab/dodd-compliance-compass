import { usePresentation, PRESENTATION_PAGES } from "@/contexts/PresentationContext";
import { Eye, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function PresentationModeBanner() {
  const { isPresentationMode, disablePresentationMode } = usePresentation();

  if (!isPresentationMode) return null;

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2">
      <div className="container flex items-center justify-center gap-3 text-sm font-medium flex-wrap">
        <Eye className="h-4 w-4 flex-shrink-0" />
        <span>
          <strong>Presentation Mode</strong> — Curated pages only, data masked
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <Info className="h-3 w-3 mr-1" />
              {PRESENTATION_PAGES.length} pages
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
        <Button
          variant="ghost"
          size="sm"
          onClick={disablePresentationMode}
          className="h-6 px-2 text-primary-foreground hover:bg-primary-foreground/20"
        >
          <X className="h-3 w-3 mr-1" />
          Exit
        </Button>
      </div>
    </div>
  );
}
