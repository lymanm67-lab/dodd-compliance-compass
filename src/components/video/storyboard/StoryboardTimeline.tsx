import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Clock, Film } from "lucide-react";
import { SceneCard } from "./SceneCard";
import type { StoryboardScene } from "./types";

interface StoryboardTimelineProps {
  scenes: StoryboardScene[];
  onUpdateScene: (id: string, updates: Partial<StoryboardScene>) => void;
  onRemoveScene: (id: string) => void;
  onDuplicateScene: (id: string) => void;
  onAddScene: (afterIndex?: number) => void;
}

export function StoryboardTimeline({
  scenes,
  onUpdateScene,
  onRemoveScene,
  onDuplicateScene,
  onAddScene,
}: StoryboardTimelineProps) {
  const totalDuration = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <div className="space-y-3">
      {/* Timeline header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Film className="h-4 w-4 text-primary" />
            Storyboard
          </h3>
          <Badge variant="secondary" className="gap-1">
            {scenes.length} scenes
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            {totalDuration}s total ({Math.floor(totalDuration / 60)}:{String(totalDuration % 60).padStart(2, "0")})
          </Badge>
        </div>
        <Button variant="outline" size="sm" onClick={() => onAddScene()}>
          <Plus className="h-4 w-4 mr-1" /> Add Scene
        </Button>
      </div>

      {/* Mini timeline bar */}
      <div className="flex gap-0.5 h-2 rounded-full overflow-hidden bg-muted">
        {scenes.map((scene, i) => (
          <div
            key={scene.id}
            className="bg-primary/60 hover:bg-primary transition-colors rounded-sm"
            style={{ flex: scene.durationSeconds }}
            title={`Scene ${scene.sceneNumber}: ${scene.durationSeconds}s`}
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
            isOnly={scenes.length <= 1}
          />
        ))}
      </div>
    </div>
  );
}
