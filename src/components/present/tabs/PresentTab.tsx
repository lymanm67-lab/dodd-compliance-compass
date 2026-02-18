import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, Monitor, StickyNote } from "lucide-react";
import { usePresentation } from "@/contexts/PresentationContext";
import { useNavigate } from "react-router-dom";

export default function PresentTab() {
  const { isPresentationMode, enablePresentationMode, disablePresentationMode } = usePresentation();
  const navigate = useNavigate();

  const handleToggle = () => {
    if (isPresentationMode) {
      disablePresentationMode();
    } else {
      enablePresentationMode();
      navigate("/command-center");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Eye className="h-5 w-5 text-primary" />
          Presentation Mode
        </h2>
        <p className="text-muted-foreground text-sm">
          Select a deck and enter fullscreen presentation with speaker notes &amp; timer
        </p>
      </div>

      <Card>
        <CardContent className="py-10 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Monitor className="h-8 w-8 text-primary" />
          </div>

          {isPresentationMode ? (
            <>
              <div className="flex items-center justify-center gap-2">
                <Badge className="bg-primary text-primary-foreground animate-pulse gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-foreground opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-foreground" />
                  </span>
                  Live
                </Badge>
                <span className="text-sm font-medium">Presentation Mode is Active</span>
              </div>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                The presentation toolbar is visible at the top of every page. Use it to navigate, share, and present.
              </p>
              <Button variant="destructive" onClick={handleToggle} className="gap-2">
                <Eye className="h-4 w-4" />
                Exit Presentation Mode
              </Button>
            </>
          ) : (
            <>
              <div>
                <h3 className="font-semibold text-lg mb-1">Ready to Present?</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  Enable Presentation Mode to hide sensitive data, show the presentation toolbar, and navigate between key pages with ease.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button onClick={handleToggle} className="gap-2">
                  <Eye className="h-4 w-4" />
                  Enter Presentation Mode
                </Button>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2">
                <span className="flex items-center gap-1"><Monitor className="h-3 w-3" /> Live navigation</span>
                <span className="flex items-center gap-1"><StickyNote className="h-3 w-3" /> Speaker notes</span>
                <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> Data masking</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
