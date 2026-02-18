import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  GripVertical, Trash2, Copy, ChevronDown, ChevronUp, Image as ImageIcon,
  Clock, Loader2, Play, CheckCircle, XCircle, Wand2
} from "lucide-react";
import type { StoryboardScene, VideoProvider } from "./types";

interface SceneCardProps {
  scene: StoryboardScene;
  onUpdate: (id: string, updates: Partial<StoryboardScene>) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
  onAddAfter: (index: number) => void;
  onGenerateClip?: (id: string, provider: VideoProvider, modelId?: string) => void;
  isOnly: boolean;
}

const MODELS = [
  { value: "luma/ray", label: "Luma Ray" },
  { value: "minimax/video-01", label: "MiniMax" },
  { value: "tencent/hunyuan-video", label: "Hunyuan" },
  { value: "kling-ai/kling-v2.1-standard", label: "Kling v2.1" },
];

function ClipStatusBadge({ status }: { status?: string }) {
  if (!status || status === "idle") return null;
  const config: Record<string, { icon: any; variant: "default" | "secondary" | "destructive"; label: string }> = {
    generating: { icon: Loader2, variant: "secondary", label: "Generating..." },
    completed: { icon: CheckCircle, variant: "default", label: "Ready" },
    failed: { icon: XCircle, variant: "destructive", label: "Failed" },
  };
  const c = config[status] || config.generating;
  const Icon = c.icon;
  return (
    <Badge variant={c.variant} className="text-xs gap-1">
      <Icon className={`h-3 w-3 ${status === "generating" ? "animate-spin" : ""}`} />
      {c.label}
    </Badge>
  );
}

export function SceneCard({ scene, onUpdate, onRemove, onDuplicate, onAddAfter, onGenerateClip, isOnly }: SceneCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [provider, setProvider] = useState<VideoProvider>("invideo");
  const [modelId, setModelId] = useState("luma/ray");
  const [outputDimensions, setOutputDimensions] = useState("1920x1080");

  const isGenerating = scene.clipStatus === "generating";
  const isCompleted = scene.clipStatus === "completed";

  return (
    <Card className={`group relative transition-all hover:shadow-md border-l-4 ${
      isCompleted ? "border-l-green-500" : isGenerating ? "border-l-yellow-500" : "border-l-primary/40"
    }`}>
      <CardContent className="p-3 space-y-2">
        {/* Header row */}
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-muted-foreground/50 cursor-grab shrink-0" />
          <Badge variant="outline" className="shrink-0 text-xs font-mono">
            {scene.sceneNumber}
          </Badge>
          <Input
            value={scene.title}
            onChange={(e) => onUpdate(scene.id, { title: e.target.value })}
            className="h-7 text-sm font-medium border-none shadow-none px-1 focus-visible:ring-1"
            placeholder="Scene title..."
          />
          <div className="flex items-center gap-1 shrink-0">
            <ClipStatusBadge status={scene.clipStatus} />
            <Badge variant="secondary" className="text-xs gap-1">
              <Clock className="h-3 w-3" />
              {scene.durationSeconds}s
            </Badge>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Preview row */}
        <div className="flex gap-3">
          <div className="w-24 h-14 rounded bg-muted/50 border flex items-center justify-center shrink-0 overflow-hidden">
            {isCompleted && scene.clipUrl ? (
              <video src={scene.clipUrl} className="w-full h-full object-cover" muted />
            ) : scene.mediaUrl ? (
              <img src={scene.mediaUrl} alt="" className="w-full h-full object-cover" />
            ) : isGenerating ? (
              <Loader2 className="h-5 w-5 text-yellow-500 animate-spin" />
            ) : (
              <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground line-clamp-2">
              {scene.narration || "No narration yet..."}
            </p>
            {scene.clipError && (
              <p className="text-xs text-destructive mt-1">{scene.clipError}</p>
            )}
          </div>
        </div>

        {/* Expanded editor */}
        {expanded && (
          <div className="space-y-3 pt-2 border-t">
            <div className="space-y-1.5">
              <Label className="text-xs">Narration / Script</Label>
              <Textarea value={scene.narration} onChange={(e) => onUpdate(scene.id, { narration: e.target.value })} rows={3} placeholder="What the narrator says..." className="text-sm resize-none" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Visual Description</Label>
              <Textarea value={scene.visualDescription} onChange={(e) => onUpdate(scene.id, { visualDescription: e.target.value })} rows={2} placeholder="What the viewer sees..." className="text-sm resize-none" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Duration (s)</Label>
                <Input type="number" min={2} max={30} value={scene.durationSeconds} onChange={(e) => onUpdate(scene.id, { durationSeconds: parseInt(e.target.value) || 5 })} className="h-8 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Transition</Label>
                <Select value={scene.transition || "cut"} onValueChange={(v) => onUpdate(scene.id, { transition: v as any })}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cut">Cut</SelectItem>
                    <SelectItem value="fade">Fade</SelectItem>
                    <SelectItem value="dissolve">Dissolve</SelectItem>
                    <SelectItem value="slide">Slide</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Text Overlay</Label>
                <Input value={scene.textOverlay || ""} onChange={(e) => onUpdate(scene.id, { textOverlay: e.target.value || null })} className="h-8 text-sm" placeholder="Optional..." />
              </div>
            </div>

            {/* Generation controls */}
            {onGenerateClip && (
              <div className="p-3 rounded-lg border bg-muted/30 space-y-2">
                <Label className="text-xs font-semibold">Generate Clip</Label>
                <div className="flex gap-2 items-end">
                  <div className="space-y-1 flex-1">
                    <Label className="text-xs">Provider</Label>
                    <Select value={provider} onValueChange={(v) => setProvider(v as VideoProvider)}>
                      <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="invideo">🎬 InVideo.ai</SelectItem>
                        <SelectItem value="shotstack">ShotStack</SelectItem>
                        <SelectItem value="replicate">Replicate</SelectItem>
                        <SelectItem value="runway">Runway</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {provider === "replicate" && (
                    <div className="space-y-1 flex-1">
                      <Label className="text-xs">Model</Label>
                      <Select value={modelId} onValueChange={setModelId}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {MODELS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-1 flex-1">
                    <Label className="text-xs">Dimensions</Label>
                    <Select value={outputDimensions} onValueChange={setOutputDimensions}>
                      <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1080x1920">9:16 (1080×1920)</SelectItem>
                        <SelectItem value="1920x1080">16:9 (1920×1080)</SelectItem>
                        <SelectItem value="1080x1080">1:1 (1080×1080)</SelectItem>
                        <SelectItem value="1280x720">720p Landscape</SelectItem>
                        <SelectItem value="720x1280">720p Portrait</SelectItem>
                        <SelectItem value="640x480">SD 480p</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    size="sm"
                    className="h-8"
                    disabled={isGenerating || !scene.visualDescription}
                    onClick={() => onGenerateClip(scene.id, provider, provider === "replicate" ? modelId : undefined)}
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isCompleted ? (
                      <>↻ Redo</>
                    ) : (
                      <><Wand2 className="h-3.5 w-3.5 mr-1" /> Generate</>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Completed clip preview */}
            {isCompleted && scene.clipUrl && (
              <div className="rounded-lg border overflow-hidden">
                <video src={scene.clipUrl} controls className="w-full max-h-48" />
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex gap-1">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => onDuplicate(scene.id)}>
                  <Copy className="h-3 w-3 mr-1" /> Duplicate
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => onAddAfter(scene.sceneNumber - 1)}>
                  + Add After
                </Button>
              </div>
              {!isOnly && (
                <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => onRemove(scene.id)}>
                  <Trash2 className="h-3 w-3 mr-1" /> Remove
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
