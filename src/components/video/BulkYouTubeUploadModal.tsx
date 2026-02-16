import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Video, Upload, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useYouTubeUpload } from "@/hooks/useYouTubeUpload";

interface SelectedVideo {
  id: string;
  title: string;
  file_path: string;
  file_size: number;
}

interface BulkYouTubeUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedVideos: SelectedVideo[];
}

type UploadStatus = "pending" | "uploading" | "done" | "error";

function cleanFilename(title: string): string {
  return title
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\d{10,}/g, "")
    .replace(/\s+/g, " ")
    .trim() || "Untitled Video";
}

function formatSize(bytes: number) {
  if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export function BulkYouTubeUploadModal({ open, onOpenChange, selectedVideos }: BulkYouTubeUploadModalProps) {
  const { uploadToYouTube, connection } = useYouTubeUpload();
  const [playlistName, setPlaylistName] = useState("DODD Compliance");
  const [privacyStatus, setPrivacyStatus] = useState<"private" | "unlisted" | "public">("private");
  const [isProcessing, setIsProcessing] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, UploadStatus>>({});
  const [currentIndex, setCurrentIndex] = useState(-1);

  const total = selectedVideos.length;
  const doneCount = Object.values(statuses).filter((s) => s === "done").length;
  const errorCount = Object.values(statuses).filter((s) => s === "error").length;
  const progress = total > 0 ? Math.round(((doneCount + errorCount) / total) * 100) : 0;
  const allDone = doneCount + errorCount === total && total > 0;

  const handleStartUpload = async () => {
    if (!connection.connected) return;
    setIsProcessing(true);
    const initialStatuses: Record<string, UploadStatus> = {};
    selectedVideos.forEach((v) => (initialStatuses[v.id] = "pending"));
    setStatuses(initialStatuses);

    for (let i = 0; i < selectedVideos.length; i++) {
      const video = selectedVideos[i];
      setCurrentIndex(i);
      setStatuses((prev) => ({ ...prev, [video.id]: "uploading" }));

      try {
        const { data: signedData } = await supabase.storage
          .from("video-assets")
          .createSignedUrl(video.file_path, 3600);

        if (!signedData?.signedUrl) throw new Error("Could not get video URL");

        const result = await uploadToYouTube({
          video_url: signedData.signedUrl,
          title: cleanFilename(video.title),
          description: `Uploaded via FocusOS Studio`,
          privacy_status: privacyStatus,
          playlist_name: playlistName || undefined,
        });

        setStatuses((prev) => ({ ...prev, [video.id]: result ? "done" : "error" }));
      } catch {
        setStatuses((prev) => ({ ...prev, [video.id]: "error" }));
      }
    }
    setCurrentIndex(-1);
  };

  const handleClose = () => {
    if (isProcessing && !allDone) return;
    setStatuses({});
    setCurrentIndex(-1);
    setIsProcessing(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-destructive" />
            Bulk Upload to YouTube — {total} video{total !== 1 ? "s" : ""}
          </DialogTitle>
        </DialogHeader>

        {!isProcessing ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Playlist (optional)</Label>
              <Input
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                placeholder="e.g. DODD Compliance"
              />
            </div>
            <div className="space-y-2">
              <Label>Privacy</Label>
              <Select value={privacyStatus} onValueChange={(v) => setPrivacyStatus(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto border rounded-lg p-2">
              <p className="text-xs font-medium text-muted-foreground px-1">Preview</p>
              {selectedVideos.map((v) => (
                <div key={v.id} className="flex items-center gap-2 p-1.5 rounded text-sm">
                  <Video className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate flex-1">{cleanFilename(v.title)}</span>
                  <Badge variant="outline" className="text-xs shrink-0">{formatSize(v.file_size)}</Badge>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Progress value={progress} className="h-3" />
            <p className="text-sm text-center text-muted-foreground">
              {allDone
                ? `Done — ${doneCount} succeeded, ${errorCount} failed`
                : `Uploading ${currentIndex + 1} of ${total}...`}
            </p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto border rounded-lg p-2">
              {selectedVideos.map((v) => {
                const status = statuses[v.id] || "pending";
                return (
                  <div key={v.id} className="flex items-center gap-2 p-1.5 rounded text-sm">
                    {status === "uploading" && <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />}
                    {status === "done" && <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />}
                    {status === "error" && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                    {status === "pending" && <Video className="h-4 w-4 text-muted-foreground shrink-0" />}
                    <span className="truncate flex-1">{cleanFilename(v.title)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <DialogFooter>
          {!isProcessing ? (
            <>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleStartUpload} disabled={!connection.connected}>
                <Upload className="h-4 w-4 mr-2" />
                Upload {total} Video{total !== 1 ? "s" : ""}
              </Button>
            </>
          ) : allDone ? (
            <Button onClick={handleClose}>Close</Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
