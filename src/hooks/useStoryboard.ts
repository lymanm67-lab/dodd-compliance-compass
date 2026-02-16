import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Storyboard, StoryboardScene, ChatMessage } from "@/components/video/storyboard/types";

function generateId() {
  return crypto.randomUUID();
}

function createDefaultScene(sceneNumber: number): StoryboardScene {
  return {
    id: generateId(),
    sceneNumber,
    title: `Scene ${sceneNumber}`,
    narration: "",
    visualDescription: "",
    durationSeconds: 5,
    mediaUrl: null,
    mediaType: null,
    transition: "cut",
    textOverlay: null,
  };
}

export function useStoryboard() {
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [generating, setGenerating] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const generateStoryboard = useCallback(async (prompt: string, sceneCount?: number) => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-storyboard", {
        body: { prompt, scene_count: sceneCount || 6 },
      });
      if (error) throw error;
      if (data.error) {
        toast({ title: "Storyboard Error", description: data.error, variant: "destructive" });
        return null;
      }

      const scenes: StoryboardScene[] = (data.scenes || []).map((s: any, i: number) => ({
        id: generateId(),
        sceneNumber: i + 1,
        title: s.title || `Scene ${i + 1}`,
        narration: s.narration || "",
        visualDescription: s.visual_description || "",
        durationSeconds: s.duration_seconds || 5,
        mediaUrl: null,
        mediaType: null,
        transition: s.transition || "cut",
        textOverlay: s.text_overlay || null,
      }));

      const board: Storyboard = {
        id: generateId(),
        title: data.title || "Untitled Storyboard",
        description: data.description || prompt,
        scenes,
        totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0),
        status: "draft",
        createdAt: new Date().toISOString(),
      };

      setStoryboard(board);
      setChatMessages([]);
      toast({ title: "Storyboard Generated! 🎬", description: `${scenes.length} scenes created.` });
      return board;
    } catch (err) {
      console.error("Storyboard generation error:", err);
      toast({ title: "Generation Failed", description: "Please try again.", variant: "destructive" });
      return null;
    } finally {
      setGenerating(false);
    }
  }, []);

  const updateScene = useCallback((sceneId: string, updates: Partial<StoryboardScene>) => {
    setStoryboard((prev) => {
      if (!prev) return prev;
      const scenes = prev.scenes.map((s) => (s.id === sceneId ? { ...s, ...updates } : s));
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  const addScene = useCallback((afterIndex?: number) => {
    setStoryboard((prev) => {
      if (!prev) return prev;
      const insertAt = afterIndex !== undefined ? afterIndex + 1 : prev.scenes.length;
      const newScene = createDefaultScene(insertAt + 1);
      const scenes = [...prev.scenes];
      scenes.splice(insertAt, 0, newScene);
      // Re-number
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  const removeScene = useCallback((sceneId: string) => {
    setStoryboard((prev) => {
      if (!prev) return prev;
      const scenes = prev.scenes.filter((s) => s.id !== sceneId);
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  const reorderScenes = useCallback((fromIndex: number, toIndex: number) => {
    setStoryboard((prev) => {
      if (!prev) return prev;
      const scenes = [...prev.scenes];
      const [moved] = scenes.splice(fromIndex, 1);
      scenes.splice(toIndex, 0, moved);
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes };
    });
  }, []);

  const duplicateScene = useCallback((sceneId: string) => {
    setStoryboard((prev) => {
      if (!prev) return prev;
      const idx = prev.scenes.findIndex((s) => s.id === sceneId);
      if (idx === -1) return prev;
      const clone = { ...prev.scenes[idx], id: generateId(), sceneNumber: idx + 2 };
      const scenes = [...prev.scenes];
      scenes.splice(idx + 1, 0, clone);
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  const sendChatMessage = useCallback(async (message: string) => {
    if (!storyboard) return;
    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("storyboard-chat", {
        body: {
          message,
          storyboard: {
            title: storyboard.title,
            scenes: storyboard.scenes.map((s) => ({
              scene_number: s.sceneNumber,
              title: s.title,
              narration: s.narration,
              visual_description: s.visualDescription,
              duration_seconds: s.durationSeconds,
              transition: s.transition,
              text_overlay: s.textOverlay,
            })),
          },
        },
      });
      if (error) throw error;

      // Apply scene updates if returned
      if (data.scene_updates && Array.isArray(data.scene_updates)) {
        setStoryboard((prev) => {
          if (!prev) return prev;
          const scenes = prev.scenes.map((s) => {
            const update = data.scene_updates.find((u: any) => u.scene_number === s.sceneNumber);
            if (!update) return s;
            return {
              ...s,
              title: update.title ?? s.title,
              narration: update.narration ?? s.narration,
              visualDescription: update.visual_description ?? s.visualDescription,
              durationSeconds: update.duration_seconds ?? s.durationSeconds,
              transition: update.transition ?? s.transition,
              textOverlay: update.text_overlay ?? s.textOverlay,
            };
          });
          return { ...prev, scenes, totalDuration: scenes.reduce((sum, sc) => sum + sc.durationSeconds, 0) };
        });
      }

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: data.message || "Done!",
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "Sorry, I couldn't process that. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  }, [storyboard]);

  const resetStoryboard = useCallback(() => {
    setStoryboard(null);
    setChatMessages([]);
  }, []);

  return {
    storyboard,
    chatMessages,
    generating,
    chatLoading,
    generateStoryboard,
    updateScene,
    addScene,
    removeScene,
    reorderScenes,
    duplicateScene,
    sendChatMessage,
    resetStoryboard,
  };
}
