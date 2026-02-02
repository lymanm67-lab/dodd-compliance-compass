import { usePresentation } from "@/contexts/PresentationContext";
import { Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PresentationModeBanner() {
  const { isPresentationMode, disablePresentationMode } = usePresentation();

  if (!isPresentationMode) return null;

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2">
      <div className="container flex items-center justify-center gap-3 text-sm font-medium flex-wrap">
        <Eye className="h-4 w-4 flex-shrink-0" />
        <span>
          <strong>Presentation Mode</strong> — Personal data is masked with fake names
        </span>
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
