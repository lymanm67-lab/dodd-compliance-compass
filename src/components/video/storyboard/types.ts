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
}

export interface Storyboard {
  id: string;
  title: string;
  description: string;
  scenes: StoryboardScene[];
  totalDuration: number;
  status: "draft" | "generating" | "ready" | "rendering";
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sceneUpdates?: Partial<StoryboardScene>[];
}
