import { useState } from "react";
import { usePageShareBroadcast } from "@/hooks/usePageShareBroadcast";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Share2, Copy, StopCircle, Radio, FlaskConical, Users, Navigation } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { PageShareTTSNavigation } from "./PageShareTTSNavigation";
import { pageShareDemoSession } from "@/data/pageShareDemoData";

export function ShareAppPages() {
  const { isActive: liveActive, shareCode: liveCode, startBroadcast, stopBroadcast } = usePageShareBroadcast();
  const { isDemoMode } = useDemo();
  const [open, setOpen] = useState(false);

  // In demo mode, show a simulated active session
  const isActive = isDemoMode ? true : liveActive;
  const shareCode = isDemoMode ? pageShareDemoSession.share_code : liveCode;

  const handleStart = async () => {
    if (isDemoMode) {
      toast.success(`Demo broadcast started! Code: ${pageShareDemoSession.share_code}`);
      return;
    }
    await startBroadcast();
  };

  const handleStop = () => {
    if (isDemoMode) {
      toast.info("Demo broadcast — this is a simulated session.");
      return;
    }
    stopBroadcast();
  };

  const handleCopyCode = () => {
    if (shareCode) {
      navigator.clipboard.writeText(shareCode);
      toast.success("Share code copied!");
    }
  };

  const handleCopyJoinUrl = () => {
    if (shareCode) {
      const url = `${window.location.origin}/join-page-share/${shareCode}`;
      navigator.clipboard.writeText(url);
      toast.success("Join link copied!");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 flex-shrink-0 text-primary-foreground hover:bg-primary-foreground/20 relative"
        >
          <Share2 className="h-3.5 w-3.5" />
          {isActive && (
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-destructive animate-pulse" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share App Pages
            {isDemoMode && (
              <Badge variant="outline" className="gap-1 text-xs border-amber-500 text-amber-600">
                <FlaskConical className="h-3 w-3" /> Demo
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Broadcast your navigation live. Audience members see the same pages in real time.
          </DialogDescription>
        </DialogHeader>

        {/* TTS Navigation */}
        <div className="border-b pb-3">
          <PageShareTTSNavigation />
        </div>

        {!isActive ? (
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Start a broadcast session and share the code with your audience. As you navigate, they'll see the same pages live.
            </p>
            <Button onClick={handleStart} className="w-full gap-2">
              <Radio className="h-4 w-4" />
              Start Broadcasting
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-center gap-2">
              <Badge variant="destructive" className="gap-1.5 px-3 py-1.5 text-lg font-mono tracking-widest">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                {shareCode}
              </Badge>
            </div>

            {/* Demo mode extras */}
            {isDemoMode && (
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg border bg-muted/50 p-2">
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                    <Users className="h-3 w-3" /> Audience
                  </div>
                  <p className="text-lg font-semibold">{pageShareDemoSession.audience_count}</p>
                </div>
                <div className="rounded-lg border bg-muted/50 p-2">
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                    <Navigation className="h-3 w-3" /> Pages Visited
                  </div>
                  <p className="text-lg font-semibold">{pageShareDemoSession.pages_visited.length}</p>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyCode} className="flex-1 gap-1.5">
                <Copy className="h-3.5 w-3.5" />
                Copy Code
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopyJoinUrl} className="flex-1 gap-1.5">
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Audience can join at <strong>/join-page-share/{shareCode}</strong> or enter the code manually.
            </p>

            <Button variant="destructive" onClick={handleStop} className="w-full gap-2">
              <StopCircle className="h-4 w-4" />
              {isDemoMode ? "End Demo Session" : "Stop Broadcasting"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
