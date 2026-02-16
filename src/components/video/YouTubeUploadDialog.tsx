import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Youtube, Link2, Unlink, ListVideo } from "lucide-react";
import { useYouTubeUpload } from "@/hooks/useYouTubeUpload";

const DEFAULT_TAGS = "DODD compliance, Ohio DODD, DSP training, disability services, compliance training, FocusOS";
const DEFAULT_DESCRIPTION = `Created with FocusOS™ Studio Agent — AI-powered compliance video production for Ohio DODD providers.

🔗 Learn more: https://focusosapp.com
📋 DODD Compliance Resources & Training`;

interface YouTubeUploadDialogProps {
  videoUrl: string;
  defaultTitle?: string;
  defaultDescription?: string;
  videoRequestId?: string;
  trigger?: React.ReactNode;
}

export function YouTubeUploadDialog({
  videoUrl,
  defaultTitle = "",
  defaultDescription = "",
  videoRequestId,
  trigger,
}: YouTubeUploadDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState(defaultDescription || DEFAULT_DESCRIPTION);
  const [privacy, setPrivacy] = useState<"private" | "unlisted" | "public">("private");
  const [tags, setTags] = useState(DEFAULT_TAGS);
  const [playlist, setPlaylist] = useState("DODD Compliance");
  const [result, setResult] = useState<{ youtube_url: string; playlist_id?: string } | null>(null);

  const {
    connection,
    connecting,
    uploading,
    connectYouTube,
    disconnectYouTube,
    uploadToYouTube,
  } = useYouTubeUpload();

  const handleUpload = async () => {
    const data = await uploadToYouTube({
      video_url: videoUrl,
      title,
      description,
      privacy_status: privacy,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      video_request_id: videoRequestId,
      playlist_name: playlist.trim() || undefined,
    });
    if (data?.youtube_url) {
      setResult(data);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      setTitle(defaultTitle);
      setDescription(defaultDescription || DEFAULT_DESCRIPTION);
      setTags(DEFAULT_TAGS);
      setPlaylist("DODD Compliance");
      setResult(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-1.5">
            <Youtube className="h-4 w-4" />
            Upload to YouTube
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Youtube className="h-5 w-5" />
            Upload to YouTube
          </DialogTitle>
          <DialogDescription>
            Upload your video directly to your YouTube channel
          </DialogDescription>
        </DialogHeader>

        {!connection.connected ? (
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Connect your YouTube account to upload videos directly from the Studio.
            </p>
            <Button onClick={connectYouTube} disabled={connecting} className="w-full gap-2">
              {connecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Link2 className="h-4 w-4" />
              )}
              {connecting ? "Connecting..." : "Connect YouTube Account"}
            </Button>
          </div>
        ) : result ? (
          <div className="space-y-4 py-4 text-center">
            <div className="rounded-full bg-primary/10 w-16 h-16 mx-auto flex items-center justify-center">
              <Youtube className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-semibold">Successfully Uploaded!</p>
              <p className="text-sm text-muted-foreground mt-1">Your video is now on YouTube</p>
              {result.playlist_id && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                  <ListVideo className="h-3 w-3" /> Added to playlist
                </p>
              )}
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => window.open(result.youtube_url, "_blank")}
            >
              <Youtube className="h-4 w-4" />
              View on YouTube
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Badge variant="default" className="gap-1 text-xs">
                  <Youtube className="h-3 w-3" />
                  {connection.channel_title || "Connected"}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={disconnectYouTube} className="h-7 text-xs gap-1">
                <Unlink className="h-3 w-3" /> Disconnect
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video title"
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground">{title.length}/100</p>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Video description"
                rows={4}
                maxLength={5000}
              />
            </div>

            <div className="space-y-2">
              <Label>Keywords / Tags (comma-separated)</Label>
              <Textarea
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="DODD compliance, DSP training, Ohio"
                rows={2}
              />
              <p className="text-xs text-muted-foreground">
                {tags.split(",").filter((t) => t.trim()).length} tags
              </p>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <ListVideo className="h-3.5 w-3.5" /> Playlist
              </Label>
              <Input
                value={playlist}
                onChange={(e) => setPlaylist(e.target.value)}
                placeholder="Playlist name (creates if doesn't exist)"
              />
              <p className="text-xs text-muted-foreground">
                Auto-creates the playlist if it doesn't exist on your channel
              </p>
            </div>

            <div className="space-y-2">
              <Label>Privacy</Label>
              <Select value={privacy} onValueChange={(v) => setPrivacy(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleUpload}
              disabled={uploading || !title}
              className="w-full gap-2"
            >
              {uploading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</>
              ) : (
                <><Youtube className="h-4 w-4" /> Upload to YouTube</>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
