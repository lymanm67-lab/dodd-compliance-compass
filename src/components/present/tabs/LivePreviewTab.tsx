import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Radio, Globe, Users, Navigation, Copy } from "lucide-react";
import { usePageShareBroadcast } from "@/hooks/usePageShareBroadcast";
import { useDemo } from "@/contexts/DemoContext";
import { pageShareDemoSession } from "@/data/pageShareDemoData";
import { PageShareTTSNavigation } from "@/components/present/PageShareTTSNavigation";
import { toast } from "sonner";

export default function LivePreviewTab() {
  const { isActive: liveActive, shareCode: liveCode, startBroadcast, stopBroadcast } = usePageShareBroadcast();
  const { isDemoMode } = useDemo();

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

  const handleCopyLink = () => {
    if (shareCode) {
      const url = `${window.location.origin}/join-page-share/${shareCode}`;
      navigator.clipboard.writeText(url);
      toast.success("Join link copied!");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          Share App Pages
        </h2>
        <p className="text-muted-foreground text-sm">
          Broadcast your current page to audience devices in real-time
        </p>
      </div>

      <PageShareTTSNavigation />

      <Card>
        <CardContent className="py-10 space-y-6">
          {!isActive ? (
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Globe className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Share App Pages</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  Start a broadcast session to share your navigation with an audience. They'll see every page you visit, synced in real time.
                </p>
              </div>
              <Button onClick={handleStart} className="gap-2">
                <Globe className="h-4 w-4" />
                Start Page Share Session
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-3">
                <Badge variant="destructive" className="gap-1.5 px-4 py-2 text-xl font-mono tracking-widest">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                  </span>
                  {shareCode}
                </Badge>
              </div>

              {isDemoMode && (
                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                  <div className="rounded-lg border bg-muted/50 p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                      <Users className="h-3 w-3" /> Audience
                    </div>
                    <p className="text-2xl font-semibold">{pageShareDemoSession.audience_count}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/50 p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                      <Navigation className="h-3 w-3" /> Pages
                    </div>
                    <p className="text-2xl font-semibold">{pageShareDemoSession.pages_visited.length}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-1.5">
                  <Copy className="h-3.5 w-3.5" /> Copy Join Link
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Audience can join at <strong>/join-page-share/{shareCode}</strong>
              </p>

              <div className="flex justify-center">
                <Button variant="destructive" onClick={handleStop} className="gap-2">
                  <Radio className="h-4 w-4" />
                  {isDemoMode ? "End Demo Session" : "Stop Broadcasting"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
