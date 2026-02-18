import { useState } from "react";
import { usePageShareBroadcast } from "@/hooks/usePageShareBroadcast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Share2, Copy, StopCircle, Radio } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export function ShareAppPages() {
  const { isActive, shareCode, startBroadcast, stopBroadcast } = usePageShareBroadcast();
  const [open, setOpen] = useState(false);

  const handleStart = async () => {
    await startBroadcast();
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
          </DialogTitle>
          <DialogDescription>
            Broadcast your navigation live. Audience members see the same pages in real time.
          </DialogDescription>
        </DialogHeader>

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

            <Button variant="destructive" onClick={stopBroadcast} className="w-full gap-2">
              <StopCircle className="h-4 w-4" />
              Stop Broadcasting
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
