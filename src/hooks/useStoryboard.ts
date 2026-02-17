import { useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Storyboard, StoryboardScene, ChatMessage, VideoProvider, SceneClipStatus } from "@/components/video/storyboard/types";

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
    clipStatus: "idle",
    clipUrl: null,
    clipJobId: null,
    clipProvider: null,
    clipError: null,
  };
}

export function useStoryboard() {
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [generating, setGenerating] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const pollingRef = useRef<Record<string, NodeJS.Timeout>>({});

  // ── Storyboard generation ────────────────────────────────────────────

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
        mediaUrl: null, mediaType: null,
        transition: s.transition || "cut",
        textOverlay: s.text_overlay || null,
        clipStatus: "idle" as SceneClipStatus,
        clipUrl: null, clipJobId: null, clipProvider: null, clipError: null,
      }));

      const board: Storyboard = {
        id: generateId(),
        title: data.title || "Untitled Storyboard",
        description: data.description || prompt,
        scenes,
        totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0),
        status: "draft",
        createdAt: new Date().toISOString(),
        finalVideoUrl: null,
        stitchJobId: null,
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

  // ── Scene CRUD ───────────────────────────────────────────────────────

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
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  const removeScene = useCallback((sceneId: string) => {
    // Clear polling for removed scene
    if (pollingRef.current[sceneId]) {
      clearInterval(pollingRef.current[sceneId]);
      delete pollingRef.current[sceneId];
    }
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
      const clone: StoryboardScene = {
        ...prev.scenes[idx],
        id: generateId(),
        sceneNumber: idx + 2,
        clipStatus: "idle",
        clipUrl: null,
        clipJobId: null,
        clipProvider: null,
        clipError: null,
      };
      const scenes = [...prev.scenes];
      scenes.splice(idx + 1, 0, clone);
      scenes.forEach((s, i) => { s.sceneNumber = i + 1; });
      return { ...prev, scenes, totalDuration: scenes.reduce((sum, s) => sum + s.durationSeconds, 0) };
    });
  }, []);

  // ── Phase 2: Per-scene clip generation ───────────────────────────────

  const startScenePolling = useCallback((sceneId: string, taskId: string, provider: VideoProvider) => {
    // Poll every 5 seconds
    const interval = setInterval(async () => {
      try {
        const { data, error } = await supabase.functions.invoke("poll-scene-clip", {
          body: { task_id: taskId, provider },
        });
        if (error) throw error;

        if (data.status === "completed" && data.output_url) {
          clearInterval(interval);
          delete pollingRef.current[sceneId];
          updateScene(sceneId, {
            clipStatus: "completed",
            clipUrl: data.output_url,
            mediaUrl: data.output_url,
            mediaType: "ai-generated",
          });
          toast({ title: `Scene clip ready! 🎬` });
        } else if (data.status === "failed") {
          clearInterval(interval);
          delete pollingRef.current[sceneId];
          updateScene(sceneId, { clipStatus: "failed", clipError: data.error || "Generation failed" });
          toast({ title: "Scene clip failed", description: data.error, variant: "destructive" });
        }
      } catch (err) {
        console.error("Scene poll error:", err);
      }
    }, 5000);

    pollingRef.current[sceneId] = interval;
  }, [updateScene]);

  const generateSceneClip = useCallback(async (
    sceneId: string,
    provider: VideoProvider = "replicate",
    modelId?: string
  ) => {
    const scene = storyboard?.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    updateScene(sceneId, { clipStatus: "generating", clipProvider: provider, clipError: null });

    try {
      const { data, error } = await supabase.functions.invoke("generate-scene-clip", {
        body: {
          scene_number: scene.sceneNumber,
          visual_description: scene.visualDescription,
          narration: scene.narration,
          provider,
          model_id: modelId,
          image_url: scene.mediaUrl || undefined,
        },
      });

      if (error) throw error;
      if (data.error) {
        updateScene(sceneId, { clipStatus: "failed", clipError: data.error });
        toast({ title: "Generation failed", description: data.error, variant: "destructive" });
        return;
      }

      updateScene(sceneId, { clipJobId: data.task_id });
      startScenePolling(sceneId, data.task_id, provider);
      toast({ title: `Scene ${scene.sceneNumber} generating...`, description: `Using ${provider}` });
    } catch (err: any) {
      console.error("Scene generation error:", err);
      updateScene(sceneId, { clipStatus: "failed", clipError: err.message });
      toast({ title: "Generation failed", variant: "destructive" });
    }
  }, [storyboard, updateScene, startScenePolling]);

  const generateAllClips = useCallback(async (provider: VideoProvider = "replicate", modelId?: string) => {
    if (!storyboard) return;
    const idleScenes = storyboard.scenes.filter((s) => s.clipStatus !== "completed" && s.clipStatus !== "generating");
    for (const scene of idleScenes) {
      await generateSceneClip(scene.id, provider, modelId);
      // Small delay between requests to avoid rate limits
      await new Promise((r) => setTimeout(r, 1000));
    }
  }, [storyboard, generateSceneClip]);

  // ── Phase 3: Video stitching ─────────────────────────────────────────

  const stitchVideo = useCallback(async () => {
    if (!storyboard) return;
    const completedScenes = storyboard.scenes.filter((s) => s.clipStatus === "completed" && s.clipUrl);
    if (completedScenes.length < 2) {
      toast({ title: "Need at least 2 completed clips to stitch", variant: "destructive" });
      return;
    }

    setStoryboard((prev) => prev ? { ...prev, status: "stitching" } : prev);

    try {
      // Step 1: Generate narration audio for scenes that have narration text
      const scenesWithNarration = completedScenes.filter((s) => s.narration && s.narration.trim() !== "");
      let narrationMap: Record<number, string> = {};

      if (scenesWithNarration.length > 0) {
        toast({ title: "Generating narration... 🎙️", description: `Creating audio for ${scenesWithNarration.length} scenes` });
        try {
          const { data: narrationData, error: narrationError } = await supabase.functions.invoke("generate-narration", {
            body: {
              scenes: scenesWithNarration.map((s) => ({
                scene_number: s.sceneNumber,
                narration: s.narration,
              })),
            },
          });

          if (!narrationError && narrationData?.narrations) {
            for (const n of narrationData.narrations) {
              if (n.audio_url) {
                narrationMap[n.scene_number] = n.audio_url;
              }
            }
          }
        } catch (narrationErr) {
          console.warn("Narration generation failed, continuing without narration:", narrationErr);
        }
      }

      // Step 2: Build clips array with all assets
      const clips = completedScenes.map((s) => ({
        url: s.clipUrl!,
        duration: s.durationSeconds,
        transition: s.transition || "cut",
        type: (s.mediaType === "image" ? "image" : "video") as "video" | "image",
        narration_url: narrationMap[s.sceneNumber] || null,
        text_overlay: s.textOverlay || null,
      }));

      // Step 3: Stitch video with all tracks
      const { data, error } = await supabase.functions.invoke("stitch-video", {
        body: { clips },
      });

      if (error) throw error;
      if (data.error) {
        toast({ title: "Stitch failed", description: data.error, variant: "destructive" });
        setStoryboard((prev) => prev ? { ...prev, status: "draft" } : prev);
        return;
      }

      setStoryboard((prev) => prev ? { ...prev, stitchJobId: data.render_id } : prev);
      toast({ title: "Stitching started! 🎬", description: "Combining clips into final video..." });

      // Poll for stitch completion
      const pollStitch = setInterval(async () => {
        try {
          const { data: pollData } = await supabase.functions.invoke("stitch-video", {
            body: { action: "poll", render_id: data.render_id },
          });

          if (pollData?.status === "completed" && pollData.output_url) {
            clearInterval(pollStitch);
            setStoryboard((prev) => prev ? {
              ...prev,
              status: "ready",
              finalVideoUrl: pollData.output_url,
            } : prev);
            toast({ title: "Final video ready! 🎉", description: "Your multi-scene video is complete." });
          } else if (pollData?.status === "failed") {
            clearInterval(pollStitch);
            setStoryboard((prev) => prev ? { ...prev, status: "draft" } : prev);
            toast({ title: "Stitch failed", description: pollData.error, variant: "destructive" });
          }
        } catch (e) {
          console.error("Stitch poll error:", e);
        }
      }, 8000);
    } catch (err: any) {
      console.error("Stitch error:", err);
      setStoryboard((prev) => prev ? { ...prev, status: "draft" } : prev);
      toast({ title: "Stitch failed", variant: "destructive" });
    }
  }, [storyboard]);

  // ── Chat ─────────────────────────────────────────────────────────────

  const sendChatMessage = useCallback(async (message: string) => {
    if (!storyboard) return;
    const userMsg: ChatMessage = { id: generateId(), role: "user", content: message, timestamp: new Date().toISOString() };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("storyboard-chat", {
        body: {
          message,
          storyboard: {
            title: storyboard.title,
            scenes: storyboard.scenes.map((s) => ({
              scene_number: s.sceneNumber, title: s.title, narration: s.narration,
              visual_description: s.visualDescription, duration_seconds: s.durationSeconds,
              transition: s.transition, text_overlay: s.textOverlay,
            })),
          },
        },
      });
      if (error) throw error;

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

      const assistantMsg: ChatMessage = { id: generateId(), role: "assistant", content: data.message || "Done!", timestamp: new Date().toISOString() };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      setChatMessages((prev) => [...prev, { id: generateId(), role: "assistant", content: "Sorry, I couldn't process that. Please try again.", timestamp: new Date().toISOString() }]);
    } finally {
      setChatLoading(false);
    }
  }, [storyboard]);

  const resetStoryboard = useCallback(() => {
    // Clear all polling
    Object.values(pollingRef.current).forEach(clearInterval);
    pollingRef.current = {};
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
    generateSceneClip,
    generateAllClips,
    stitchVideo,
  };
}
