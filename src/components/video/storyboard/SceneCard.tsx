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
  Clock, Type, Film
} from "lucide-react";
import type { StoryboardScene } from "./types";

interface SceneCardProps {
  scene: StoryboardScene;
  onUpdate: (id: string, updates: Partial<StoryboardScene>) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
  onAddAfter: (index: number) => void;
  isOnly: boolean;
}

export function SceneCard({ scene, onUpdate, onRemove, onDuplicate, onAddAfter, isOnly }: SceneCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="group relative transition-all hover:shadow-md border-l-4 border-l-primary/40">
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
            <Badge variant="secondary" className="text-xs gap-1">
              <Clock className="h-3 w-3" />
              {scene.durationSeconds}s
            </Badge>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Preview row - always visible */}
        <div className="flex gap-3">
          {/* Thumbnail */}
          <div className="w-24 h-14 rounded bg-muted/50 border flex items-center justify-center shrink-0 overflow-hidden">
            {scene.mediaUrl ? (
              <img src={scene.mediaUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
            )}
          </div>
          {/* Narration preview */}
          <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
            {scene.narration || "No narration yet..."}
          </p>
        </div>

        {/* Expanded editor */}
        {expanded && (
          <div className="space-y-3 pt-2 border-t">
            <div className="space-y-1.5">
              <Label className="text-xs">Narration / Script</Label>
              <Textarea
                value={scene.narration}
                onChange={(e) => onUpdate(scene.id, { narration: e.target.value })}
                rows={3}
                placeholder="What the narrator says during this scene..."
                className="text-sm resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Visual Description</Label>
              <Textarea
                value={scene.visualDescription}
                onChange={(e) => onUpdate(scene.id, { visualDescription: e.target.value })}
                rows={2}
                placeholder="What the viewer sees..."
                className="text-sm resize-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Duration (s)</Label>
                <Input
                  type="number"
                  min={2}
                  max={30}
                  value={scene.durationSeconds}
                  onChange={(e) => onUpdate(scene.id, { durationSeconds: parseInt(e.target.value) || 5 })}
                  className="h-8 text-sm"
                />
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
                <Input
                  value={scene.textOverlay || ""}
                  onChange={(e) => onUpdate(scene.id, { textOverlay: e.target.value || null })}
                  className="h-8 text-sm"
                  placeholder="Optional..."
                />
              </div>
            </div>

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
