import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useVideoWorker, VideoApp, VideoProvider } from "@/hooks/useVideoWorker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImagePlus, Loader2, Upload, Video, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function ImageToVideoForm({ onGenerated, preloadImageUrl }: { onGenerated?: () => void; preloadImageUrl?: string | null }) {
  const { user } = useAuth();
  const { submitVideoRequest } = useVideoWorker();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [app, setApp] = useState<VideoApp>("focusos");
  const [provider, setProvider] = useState<VideoProvider>("invideo");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [duration, setDuration] = useState(5);
  const [outputDimensions, setOutputDimensions] = useState("1920x1080");

  // Handle preloaded image URL from AI Images tab
  useEffect(() => {
    if (preloadImageUrl) {
      setImagePreview(preloadImageUrl);
      setImageFile(null); // It's a URL, not a file
    }
  }, [preloadImageUrl]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file (JPG, PNG, WebP).", variant: "destructive" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Image must be under 10MB.", variant: "destructive" });
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!imagePreview || !user || !prompt) return;
    setGenerating(true);

    try {
      let signedUrl: string;
      let storagePath: string | undefined;

      if (imageFile) {
        // Upload image to storage
        setUploading(true);
        const ext = imageFile.name.split(".").pop();
        const path = `${user.id}/frames/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("video-assets")
          .upload(path, imageFile, { contentType: imageFile.type });
        if (uploadError) throw uploadError;
        setUploading(false);

        const { data: signedData } = await supabase.storage
          .from("video-assets")
          .createSignedUrl(path, 3600);
        if (!signedData?.signedUrl) throw new Error("Failed to get signed URL");
        signedUrl = signedData.signedUrl;
        storagePath = path;
      } else {
        // Preloaded URL (from AI Images)
        signedUrl = imagePreview!;
      }

      // Submit video request with image_url
      const result = await submitVideoRequest({
        app,
        template: "image_to_video",
        title: title || "Image-to-Video",
        script: prompt,
        duration_seconds: duration,
        aspect_ratio: aspectRatio,
        provider,
        image_url: signedUrl,
        image_storage_path: storagePath,
      } as any);

      if (result) {
        toast({ title: "Image-to-Video Queued! 🎬", description: "Your still frame is being animated." });
        clearImage();
        setPrompt("");
        setTitle("");
        onGenerated?.();
      }
    } catch (err: any) {
      console.error("Image-to-video error:", err);
      toast({ title: "Upload Failed", description: err.message || "Please try again.", variant: "destructive" });
    } finally {
      setUploading(false);
      setGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImagePlus className="h-5 w-5 text-primary" />
          Image to Video
        </CardTitle>
        <CardDescription>Upload a still frame and animate it into a video</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image upload zone */}
        <div className="space-y-2">
          <Label>Still Frame Image</Label>
          {imagePreview ? (
            <div className="relative inline-block">
              <img src={imagePreview} alt="Preview" className="max-h-48 rounded-lg border object-cover" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                onClick={clearImage}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
            >
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload an image (JPG, PNG, WebP)</p>
              <p className="text-xs text-muted-foreground mt-1">Max 10MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div className="space-y-2">
          <Label>Title (optional)</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Animated training intro" />
        </div>

        <div className="space-y-2">
          <Label>Motion Prompt</Label>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how the image should animate, e.g., 'Slow zoom in with gentle motion, professional training video style'"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>App</Label>
            <Select value={app} onValueChange={(v) => setApp(v as VideoApp)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="compass">Compliance Compass</SelectItem>
                <SelectItem value="focusos">FocusOS™ Content</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as VideoProvider)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ltx">🎬 LTX-2 Pro</SelectItem>
                <SelectItem value="invideo">🎬 InVideo.ai</SelectItem>
                <SelectItem value="runway">Runway</SelectItem>
                <SelectItem value="replicate">Replicate</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Duration (seconds)</Label>
            <Select value={String(duration)} onValueChange={(v) => setDuration(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 seconds</SelectItem>
                <SelectItem value="10">10 seconds</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Aspect Ratio</Label>
            <Select value={aspectRatio} onValueChange={setAspectRatio}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                <SelectItem value="1:1">1:1 (Square)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Output Dimensions</Label>
            <Select value={outputDimensions} onValueChange={setOutputDimensions}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1080x1920">9:16 Portrait (1080×1920)</SelectItem>
                <SelectItem value="1920x1080">16:9 Landscape (1920×1080)</SelectItem>
                <SelectItem value="1080x1080">1:1 Square (1080×1080)</SelectItem>
                <SelectItem value="1280x720">HD 720p Landscape (1280×720)</SelectItem>
                <SelectItem value="720x1280">HD 720p Portrait (720×1280)</SelectItem>
                <SelectItem value="640x480">SD 480p (640×480)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!imagePreview || !prompt || generating}
          className="w-full"
          size="lg"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {uploading ? "Uploading Image..." : "Generating Video..."}
            </>
          ) : (
            <>
              <Video className="h-4 w-4 mr-2" />
              Animate Image
            </>
          )}
        </Button>

        {provider === "invideo" && (
          <div className="flex items-start gap-2 p-3 rounded-lg border border-primary/30 bg-primary/5">
            <Video className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              <strong>Note:</strong> InVideo.ai will open in a new tab. Your script will be copied to clipboard — paste it into InVideo's editor to create your video.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
