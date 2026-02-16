import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, Video, Loader2, Play, Download, Trash2, Scissors, FileText, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface UploadedVideo {
  id: string;
  title: string;
  file_path: string;
  file_size: number;
  duration_seconds: number | null;
  notes: string | null;
  created_at: string;
}

export function VideoUploadEditor() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [videos, setVideos] = useState<UploadedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Editor state
  const [editingVideo, setEditingVideo] = useState<UploadedVideo | null>(null);
  const [playUrl, setPlayUrl] = useState<string | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100);

  const fetchVideos = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("video_uploads" as any)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setVideos((data || []) as unknown as UploadedVideo[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast({ title: "Invalid file", description: "Please select a video file (MP4, WebM, MOV).", variant: "destructive" });
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      toast({ title: "File too large", description: "Video must be under 100MB.", variant: "destructive" });
      return;
    }
    setSelectedFile(file);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;
    setUploading(true);
    try {
      const ext = selectedFile.name.split(".").pop();
      const path = `${user.id}/uploads/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("video-assets")
        .upload(path, selectedFile, { contentType: selectedFile.type });
      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from("video_uploads" as any)
        .insert({
          user_id: user.id,
          title: title || selectedFile.name,
          file_path: path,
          file_size: selectedFile.size,
          notes: notes || null,
        } as any);
      if (dbError) throw dbError;

      toast({ title: "Video Uploaded! 📹", description: "Your video is ready in the library." });
      setSelectedFile(null);
      setTitle("");
      setNotes("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchVideos();
    } catch (err: any) {
      console.error("Video upload error:", err);
      toast({ title: "Upload Failed", description: err.message || "Please try again.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handlePlay = async (video: UploadedVideo) => {
    const { data } = await supabase.storage
      .from("video-assets")
      .createSignedUrl(video.file_path, 3600);
    if (data?.signedUrl) {
      setPlayUrl(data.signedUrl);
      setEditingVideo(video);
      setTrimStart(0);
      setTrimEnd(100);
    }
  };

  const handleDownload = async (video: UploadedVideo) => {
    const { data } = await supabase.storage
      .from("video-assets")
      .createSignedUrl(video.file_path, 3600);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const handleDelete = async (video: UploadedVideo) => {
    await supabase.storage.from("video-assets").remove([video.file_path]);
    await supabase.from("video_uploads" as any).delete().eq("id", video.id);
    toast({ title: "Video deleted" });
    fetchVideos();
    if (editingVideo?.id === video.id) {
      setEditingVideo(null);
      setPlayUrl(null);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div className="space-y-6">
      {/* Upload section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Video
          </CardTitle>
          <CardDescription>Upload existing videos for storage and editing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {selectedFile ? (
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
              <Video className="h-8 w-8 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">{formatSize(selectedFile.size)}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
            >
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload a video (MP4, WebM, MOV)</p>
              <p className="text-xs text-muted-foreground mt-1">Max 100MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleFileSelect}
            className="hidden"
          />

          {selectedFile && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video title" />
              </div>
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes about this video..." rows={2} />
              </div>
              <Button onClick={handleUpload} disabled={uploading} className="w-full">
                {uploading ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="h-4 w-4 mr-2" /> Upload Video</>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Video library */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            Uploaded Videos
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-8">
              <Video className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No uploaded videos yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {videos.map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium truncate">{v.title}</h4>
                      <Badge variant="outline" className="text-xs">{formatSize(v.file_size)}</Badge>
                    </div>
                    {v.notes && <p className="text-xs text-muted-foreground truncate mt-1">{v.notes}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{new Date(v.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => handlePlay(v)}>
                      <Play className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDownload(v)}>
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(v)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Video editor dialog */}
      <Dialog open={!!editingVideo} onOpenChange={(o) => { if (!o) { setEditingVideo(null); setPlayUrl(null); } }}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scissors className="h-5 w-5" />
              Video Editor — {editingVideo?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {playUrl && (
              <video src={playUrl} controls className="w-full rounded-lg max-h-[400px]" />
            )}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Scissors className="h-4 w-4" /> Trim Range
              </Label>
              <div className="px-2">
                <Slider
                  value={[trimStart, trimEnd]}
                  onValueChange={([s, e]) => { setTrimStart(s); setTrimEnd(e); }}
                  min={0}
                  max={100}
                  step={1}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Start: {trimStart}%</span>
                <span>End: {trimEnd}%</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Trim markers are visual only. Server-side trim processing coming soon.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
