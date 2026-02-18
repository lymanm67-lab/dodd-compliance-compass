import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Clock, Film, Wand2, Loader2, Link, Play, Download, Youtube } from "lucide-react";
import { YouTubeUploadDialog } from "@/components/video/YouTubeUploadDialog";
import { SceneCard } from "./SceneCard";
import type { StoryboardScene, VideoProvider } from "./types";

interface StoryboardTimelineProps {
  scenes: StoryboardScene[];
  onUpdateScene: (id: string, updates: Partial<StoryboardScene>) => void;
  onRemoveScene: (id: string) => void;
  onDuplicateScene: (id: string) => void;
  onAddScene: (afterIndex?: number) => void;
  onGenerateClip?: (id: string, provider: VideoProvider, modelId?: string) => void;
  onGenerateAll?: (provider: VideoProvider, modelId?: string) => void;
  onStitch?: () => void;
  storyboardStatus?: string;
  finalVideoUrl?: string | null;
}

export function StoryboardTimeline({
  scenes,
  onUpdateScene,
  onRemoveScene,
  onDuplicateScene,
  onAddScene,
  onGenerateClip,
  onGenerateAll,
  onStitch,
  storyboardStatus,
  finalVideoUrl,
}: StoryboardTimelineProps) {
  const totalDuration = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);
  const completedCount = scenes.filter((s) => s.clipStatus === "completed").length;
  const generatingCount = scenes.filter((s) => s.clipStatus === "generating").length;
  const allCompleted = completedCount === scenes.length && scenes.length > 0;
  const isStitching = storyboardStatus === "stitching";

  const [bulkProvider, setBulkProvider] = useState<VideoProvider>("invideo");
  const [bulkModel, setBulkModel] = useState("luma/ray");

  return (
    <div className="space-y-3">
      {/* Timeline header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Film className="h-4 w-4 text-primary" />
            Storyboard
          </h3>
          <Badge variant="secondary" className="gap-1">{scenes.length} scenes</Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            {totalDuration}s ({Math.floor(totalDuration / 60)}:{String(totalDuration % 60).padStart(2, "0")})
          </Badge>
          {completedCount > 0 && (
            <Badge variant="default" className="gap-1 text-xs">
              {completedCount}/{scenes.length} clips ready
            </Badge>
          )}
          {generatingCount > 0 && (
            <Badge variant="secondary" className="gap-1 text-xs">
              <Loader2 className="h-3 w-3 animate-spin" /> {generatingCount} generating
            </Badge>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => onAddScene()}>
          <Plus className="h-4 w-4 mr-1" /> Add Scene
        </Button>
      </div>

      {/* Bulk generation controls */}
      {onGenerateAll && (
        <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/30 flex-wrap">
          <Select value={bulkProvider} onValueChange={(v) => setBulkProvider(v as VideoProvider)}>
            <SelectTrigger className="h-8 w-32 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="invideo">🎬 InVideo.ai</SelectItem>
              <SelectItem value="shotstack">ShotStack</SelectItem>
              <SelectItem value="replicate">Replicate</SelectItem>
              <SelectItem value="runway">Runway</SelectItem>
            </SelectContent>
          </Select>
          {bulkProvider === "replicate" && (
            <Select value={bulkModel} onValueChange={setBulkModel}>
              <SelectTrigger className="h-8 w-32 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="luma/ray">Luma Ray</SelectItem>
                <SelectItem value="minimax/video-01">MiniMax</SelectItem>
                <SelectItem value="tencent/hunyuan-video">Hunyuan</SelectItem>
                <SelectItem value="kling-ai/kling-v2.1-standard">Kling v2.1</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Button
            size="sm"
            className="h-8"
            disabled={generatingCount > 0}
            onClick={() => onGenerateAll(bulkProvider, bulkProvider === "replicate" ? bulkModel : undefined)}
          >
            {generatingCount > 0 ? (
              <><Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> Generating...</>
            ) : (
              <><Wand2 className="h-3.5 w-3.5 mr-1" /> Generate All Clips</>
            )}
          </Button>

          {onStitch && completedCount >= 2 && (
            <Button
              size="sm"
              variant="default"
              className="h-8 ml-auto"
              disabled={isStitching}
              onClick={onStitch}
            >
              {isStitching ? (
                <><Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> Stitching...</>
              ) : (
                <><Link className="h-3.5 w-3.5 mr-1" /> Stitch Final Video ({completedCount} clips)</>
              )}
            </Button>
          )}
        </div>
      )}

      {/* Final video player */}
      {finalVideoUrl && (
        <div className="rounded-lg border overflow-hidden bg-black">
          <video src={finalVideoUrl} controls className="w-full max-h-[400px]" />
          <div className="flex items-center gap-2 p-3 bg-muted/50">
            <Badge variant="default" className="gap-1">
              <Play className="h-3 w-3" /> Final Video Ready
            </Badge>
            <Button size="sm" variant="outline" className="h-7" onClick={() => window.open(finalVideoUrl, "_blank")}>
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
            <YouTubeUploadDialog
              videoUrl={finalVideoUrl}
              defaultTitle="Studio Agent Video"
              trigger={
                <Button size="sm" variant="outline" className="h-7 gap-1">
                  <Youtube className="h-3.5 w-3.5 text-red-500" /> YouTube
                </Button>
              }
            />
          </div>
        </div>
      )}

      {/* Mini timeline bar */}
      <div className="flex gap-0.5 h-3 rounded-full overflow-hidden bg-muted">
        {scenes.map((scene) => (
          <div
            key={scene.id}
            className={`transition-colors rounded-sm ${
              scene.clipStatus === "completed" ? "bg-green-500" :
              scene.clipStatus === "generating" ? "bg-yellow-500 animate-pulse" :
              scene.clipStatus === "failed" ? "bg-destructive" :
              "bg-primary/40"
            }`}
            style={{ flex: scene.durationSeconds }}
            title={`Scene ${scene.sceneNumber}: ${scene.durationSeconds}s — ${scene.clipStatus || "idle"}`}
          />
        ))}
      </div>

      {/* Scene cards */}
      <div className="space-y-2">
        {scenes.map((scene) => (
          <SceneCard
            key={scene.id}
            scene={scene}
            onUpdate={onUpdateScene}
            onRemove={onRemoveScene}
            onDuplicate={onDuplicateScene}
            onAddAfter={onAddScene}
            onGenerateClip={onGenerateClip}
            isOnly={scenes.length <= 1}
          />
        ))}
      </div>
    </div>
  );
}
