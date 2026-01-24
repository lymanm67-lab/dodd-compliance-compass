import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface TrainingVideo {
  id: string;
  title: string;
  description: string | null;
  youtube_url: string;
  youtube_id: string;
  category: string;
  duration_minutes: number | null;
  thumbnail_url: string | null;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface NewTrainingVideo {
  title: string;
  description?: string;
  youtube_url: string;
  category: string;
  duration_minutes?: number;
  is_featured?: boolean;
}

// Extract YouTube ID from various URL formats
export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// Get YouTube thumbnail URL
export function getYouTubeThumbnail(youtubeId: string): string {
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

export function useTrainingVideos() {
  const [videos, setVideos] = useState<TrainingVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from("training_videos")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error: any) {
      console.error("Error fetching training videos:", error);
      toast({
        title: "Error",
        description: "Failed to load training videos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addVideo = async (video: NewTrainingVideo) => {
    const youtubeId = extractYouTubeId(video.youtube_url);
    if (!youtubeId) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid YouTube URL",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase.from("training_videos").insert({
        title: video.title,
        description: video.description || null,
        youtube_url: video.youtube_url,
        youtube_id: youtubeId,
        category: video.category,
        duration_minutes: video.duration_minutes || null,
        thumbnail_url: getYouTubeThumbnail(youtubeId),
        is_featured: video.is_featured || false,
      });

      if (error) throw error;

      toast({
        title: "Video Added",
        description: "Training video has been added successfully",
      });

      await fetchVideos();
      return true;
    } catch (error: any) {
      console.error("Error adding video:", error);
      toast({
        title: "Error",
        description: "Failed to add training video",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateVideo = async (id: string, updates: Partial<NewTrainingVideo>) => {
    try {
      const updateData: any = { ...updates };
      
      if (updates.youtube_url) {
        const youtubeId = extractYouTubeId(updates.youtube_url);
        if (!youtubeId) {
          toast({
            title: "Invalid URL",
            description: "Please enter a valid YouTube URL",
            variant: "destructive",
          });
          return false;
        }
        updateData.youtube_id = youtubeId;
        updateData.thumbnail_url = getYouTubeThumbnail(youtubeId);
      }

      const { error } = await supabase
        .from("training_videos")
        .update(updateData)
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Video Updated",
        description: "Training video has been updated successfully",
      });

      await fetchVideos();
      return true;
    } catch (error: any) {
      console.error("Error updating video:", error);
      toast({
        title: "Error",
        description: "Failed to update training video",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteVideo = async (id: string) => {
    try {
      const { error } = await supabase
        .from("training_videos")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Video Deleted",
        description: "Training video has been removed",
      });

      await fetchVideos();
      return true;
    } catch (error: any) {
      console.error("Error deleting video:", error);
      toast({
        title: "Error",
        description: "Failed to delete training video",
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const categories = [...new Set(videos.map((v) => v.category))];
  const featuredVideos = videos.filter((v) => v.is_featured);

  return {
    videos,
    loading,
    categories,
    featuredVideos,
    addVideo,
    updateVideo,
    deleteVideo,
    refetch: fetchVideos,
  };
}
