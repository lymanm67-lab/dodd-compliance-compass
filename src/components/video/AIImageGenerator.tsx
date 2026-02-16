import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wand2, Download, Image, Pencil, LayoutGrid, Sparkles, RefreshCw, Video } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const THUMBNAIL_PRESETS = [
  { value: "1280x720", label: "YouTube Thumbnail (1280×720)" },
  { value: "1200x630", label: "Social / OG Image (1200×630)" },
  { value: "1080x1920", label: "Story / Reel (1080×1920)" },
  { value: "1024x1024", label: "Square Post (1024×1024)" },
  { value: "800x800", label: "Profile Picture (800×800)" },
  { value: "1920x1080", label: "Widescreen Banner (1920×1080)" },
];

interface GeneratedImage {
  image_url: string;
  storage_url?: string;
  storage_path?: string;
  description: string;
  prompt: string;
  mode: string;
  timestamp: number;
}

/** Upload a base64 data-url to video-assets bucket, return signed URL + path */
async function persistToStorage(dataUrl: string, userId: string): Promise<{ signedUrl: string; path: string } | null> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = blob.type.includes("png") ? "png" : "jpg";
    const path = `${userId}/ai-images/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("video-assets")
      .upload(path, blob, { contentType: blob.type });
    if (error) throw error;
    const { data } = await supabase.storage
      .from("video-assets")
      .createSignedUrl(path, 60 * 60 * 24 * 7); // 7-day URL
    return data ? { signedUrl: data.signedUrl, path } : null;
  } catch (e) {
    console.error("Storage persist error:", e);
    return null;
  }
}

export function AIImageGenerator({ onSendToVideo }: { onSendToVideo?: (imageUrl: string) => void }) {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [quality, setQuality] = useState<"fast" | "pro">("fast");
  const [size, setSize] = useState("1024x1024");
  const [generating, setGenerating] = useState(false);
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);

  // Edit mode
  const [editPrompt, setEditPrompt] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generate = async (mode: "create" | "thumbnail" | "edit") => {
    const activePrompt = mode === "edit" ? editPrompt : prompt;
    if (!activePrompt) {
      toast({ title: "Please enter a prompt", variant: "destructive" });
      return;
    }
    if (mode === "edit" && !editImageUrl) {
      toast({ title: "Please upload or select a source image", variant: "destructive" });
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: {
          prompt: activePrompt,
          mode: mode === "edit" ? "edit" : "create",
          image_url: mode === "edit" ? editImageUrl : undefined,
          size: mode === "thumbnail" ? size : mode === "create" ? "1024x1024" : undefined,
          quality,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Persist to storage
      let storageInfo: { signedUrl: string; path: string } | null = null;
      if (user && data.image_url?.startsWith("data:")) {
        storageInfo = await persistToStorage(data.image_url, user.id);
      }

      const newImage: GeneratedImage = {
        image_url: data.image_url,
        storage_url: storageInfo?.signedUrl,
        storage_path: storageInfo?.path,
        description: data.description || "",
        prompt: activePrompt,
        mode,
        timestamp: Date.now(),
      };
      setGallery((prev) => [newImage, ...prev]);
      toast({ title: "Image generated!", description: storageInfo ? "Saved to project storage." : undefined });
    } catch (e: any) {
      console.error(e);
      toast({ title: "Generation failed", description: e.message || "Unknown error", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditFile(file);
    const reader = new FileReader();
    reader.onload = () => setEditImageUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  /** Refine: feed a generated image back into the edit tab */
  const handleRefine = (img: GeneratedImage) => {
    setEditImageUrl(img.storage_url || img.image_url);
    setEditPrompt("");
    toast({ title: "Image loaded for refinement", description: "Switch to the Edit Image tab and describe your changes." });
  };

  /** Send to Image-to-Video tab */
  const handleSendToVideo = (img: GeneratedImage) => {
    const url = img.storage_url || img.image_url;
    if (onSendToVideo) {
      onSendToVideo(url);
      toast({ title: "Sent to Image-to-Video", description: "Switch to the Image to Video tab to animate it." });
    }
  };

  const downloadImage = (imageUrl: string, filename: string) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = filename;
    link.click();
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Image Generator
          </CardTitle>
          <CardDescription>
            Two models: ⚡ Fast (Gemini Flash) &amp; ✨ Pro (Gemini Pro) — no extra API keys needed. Images auto-saved to storage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="create">
            <TabsList>
              <TabsTrigger value="create">
                <Wand2 className="h-3.5 w-3.5 mr-1" /> Text to Image
              </TabsTrigger>
              <TabsTrigger value="thumbnail">
                <LayoutGrid className="h-3.5 w-3.5 mr-1" /> Thumbnails
              </TabsTrigger>
              <TabsTrigger value="edit">
                <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Image
              </TabsTrigger>
            </TabsList>

            {/* Text to Image */}
            <TabsContent value="create" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Describe your image</Label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A professional training instructor in a modern office presenting a compliance checklist on a whiteboard, photorealistic, corporate photography..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Quality</Label>
                <Select value={quality} onValueChange={(v) => setQuality(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fast">⚡ Fast (Gemini Flash)</SelectItem>
                    <SelectItem value="pro">✨ High Quality (Gemini Pro)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => generate("create")} disabled={generating || !prompt} className="w-full">
                {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
                {generating ? "Generating..." : "Generate Image"}
              </Button>
            </TabsContent>

            {/* Thumbnails */}
            <TabsContent value="thumbnail" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Describe your thumbnail</Label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A bold YouTube thumbnail showing a compliance audit checklist with a green checkmark, vibrant colors, text overlay space..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Preset Size</Label>
                  <Select value={size} onValueChange={setSize}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {THUMBNAIL_PRESETS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quality</Label>
                  <Select value={quality} onValueChange={(v) => setQuality(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fast">⚡ Fast</SelectItem>
                      <SelectItem value="pro">✨ High Quality</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={() => generate("thumbnail")} disabled={generating || !prompt} className="w-full">
                {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LayoutGrid className="h-4 w-4 mr-2" />}
                {generating ? "Generating..." : "Generate Thumbnail"}
              </Button>
            </TabsContent>

            {/* Edit Image */}
            <TabsContent value="edit" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Source image {editImageUrl ? "(loaded)" : ""}</Label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleEditFileChange}
                />
                {editImageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border max-w-xs">
                    <img src={editImageUrl} alt="Source" className="w-full h-auto" />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>Edit instructions</Label>
                <Textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="Make the background more professional, add subtle corporate branding, enhance lighting..."
                  rows={3}
                />
              </div>
              <Button onClick={() => generate("edit")} disabled={generating || !editPrompt || !editImageUrl} className="w-full">
                {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Pencil className="h-4 w-4 mr-2" />}
                {generating ? "Processing..." : "Edit Image"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Gallery */}
      {gallery.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Image className="h-5 w-5 text-primary" />
              Generated Images
              <Badge variant="secondary">{gallery.length}</Badge>
            </CardTitle>
            <CardDescription>Hover to download, refine, or send to video</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gallery.map((img, i) => (
                <div key={img.timestamp} className="rounded-lg border overflow-hidden group relative">
                  <img src={img.image_url} alt={img.prompt} className="w-full h-auto" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 gap-2">
                    <div className="flex-1 min-w-0 flex items-end">
                      <div>
                        <p className="text-white text-xs truncate">{img.prompt}</p>
                        <div className="flex gap-1 mt-1">
                          <Badge variant="outline" className="text-white border-white/40 text-xs">
                            {img.mode === "create" ? "Text to Image" : img.mode === "thumbnail" ? "Thumbnail" : "Edited"}
                          </Badge>
                          {img.storage_path && (
                            <Badge variant="outline" className="text-emerald-300 border-emerald-400/40 text-xs">
                              Saved
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <Button variant="secondary" size="sm" onClick={() => downloadImage(img.image_url, `studio-agent-${i}.png`)}>
                        <Download className="h-4 w-4 mr-1" /> Download
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => handleRefine(img)}>
                        <RefreshCw className="h-4 w-4 mr-1" /> Refine
                      </Button>
                      {onSendToVideo && (
                        <Button variant="secondary" size="sm" onClick={() => handleSendToVideo(img)}>
                          <Video className="h-4 w-4 mr-1" /> Video
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
