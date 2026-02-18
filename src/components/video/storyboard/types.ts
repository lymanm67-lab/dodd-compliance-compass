export type SceneClipStatus = "idle" | "generating" | "completed" | "failed";
export type VideoProvider = "replicate" | "runway" | "shotstack" | "invideo";

export interface StoryboardScene {
  id: string;
  sceneNumber: number;
  title: string;
  narration: string;
  visualDescription: string;
  durationSeconds: number;
  mediaUrl?: string | null;
  mediaType?: "image" | "video" | "ai-generated" | null;
  transition?: "cut" | "fade" | "dissolve" | "slide";
  textOverlay?: string | null;
  // Phase 2: Per-scene generation
  clipStatus?: SceneClipStatus;
  clipUrl?: string | null;
  clipJobId?: string | null;
  clipProvider?: VideoProvider | null;
  clipError?: string | null;
}

export interface Storyboard {
  id: string;
  title: string;
  description: string;
  scenes: StoryboardScene[];
  totalDuration: number;
  status: "draft" | "generating" | "rendering" | "stitching" | "ready";
  createdAt: string;
  // Phase 3: Final video
  finalVideoUrl?: string | null;
  stitchJobId?: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sceneUpdates?: Partial<StoryboardScene>[];
}
