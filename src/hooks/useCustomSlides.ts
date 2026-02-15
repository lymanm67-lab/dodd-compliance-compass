import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export interface CustomSlide {
  id: string;
  file_name: string;
  file_path: string;
  title: string | null;
  sort_order: number;
  created_at: string;
  publicUrl: string;
}

export function useCustomSlides() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const { data: customSlides = [], isLoading } = useQuery({
    queryKey: ["custom-slides", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("custom_slides")
        .select("*")
        .eq("user_id", user.id)
        .order("sort_order", { ascending: true });

      if (error) throw error;

      const slidesWithUrls = await Promise.all(
        (data || []).map(async (slide) => {
          const { data: urlData } = await supabase.storage
            .from("custom-slides")
            .createSignedUrl(slide.file_path, 3600); // 1 hour expiry
          return {
            ...slide,
            publicUrl: urlData?.signedUrl || "",
          } as CustomSlide;
        })
      );
      return slidesWithUrls;
    },
    enabled: !!user,
  });

  const uploadSlides = useCallback(
    async (files: FileList) => {
      if (!user) {
        toast.error("Please sign in to upload custom slides.");
        return;
      }

      setIsUploading(true);
      let successCount = 0;
      const currentCount = customSlides.length;

      try {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const isPptx = file.name.toLowerCase().endsWith(".pptx") || 
            file.type === "application/vnd.openxmlformats-officedocument.presentationml.presentation";
          const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
          const isImage = file.type.startsWith("image/");

          if (!isImage && !isPptx && !isPdf) {
            toast.error(`"${file.name}" is not supported. Use images, PDF, or PPTX files.`);
            continue;
          }
          if (file.size > 10 * 1024 * 1024) {
            toast.error(`"${file.name}" exceeds the 10MB limit.`);
            continue;
          }

          const ext = file.name.split(".").pop() || "png";
          const storagePath = `${user.id}/${Date.now()}-${i}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from("custom-slides")
            .upload(storagePath, file);

          if (uploadError) {
            console.error("Upload error:", uploadError);
            toast.error(`Failed to upload "${file.name}".`);
            continue;
          }

          const { error: dbError } = await supabase.from("custom_slides").insert({
            user_id: user.id,
            file_name: file.name,
            file_path: storagePath,
            title: file.name.replace(/\.[^.]+$/, ""),
            sort_order: currentCount + i,
          });

          if (dbError) {
            console.error("DB error:", dbError);
            toast.error(`Failed to save metadata for "${file.name}".`);
            continue;
          }

          successCount++;
        }

        if (successCount > 0) {
          toast.success(`${successCount} slide${successCount > 1 ? "s" : ""} uploaded successfully!`);
          queryClient.invalidateQueries({ queryKey: ["custom-slides", user.id] });
        }
      } finally {
        setIsUploading(false);
      }
    },
    [user, customSlides.length, queryClient]
  );

  const deleteSlide = useCallback(
    async (slide: CustomSlide) => {
      if (!user) return;

      const { error: storageError } = await supabase.storage
        .from("custom-slides")
        .remove([slide.file_path]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }

      const { error: dbError } = await supabase
        .from("custom_slides")
        .delete()
        .eq("id", slide.id);

      if (dbError) {
        toast.error("Failed to delete slide.");
        return;
      }

      toast.success("Slide deleted.");
      queryClient.invalidateQueries({ queryKey: ["custom-slides", user.id] });
    },
    [user, queryClient]
  );

  const updateTitle = useCallback(
    async (slideId: string, title: string) => {
      const { error } = await supabase
        .from("custom_slides")
        .update({ title })
        .eq("id", slideId);

      if (error) {
        toast.error("Failed to update title.");
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["custom-slides", user?.id] });
    },
    [user, queryClient]
  );

  return {
    customSlides,
    isLoading,
    isUploading,
    uploadSlides,
    deleteSlide,
    updateTitle,
  };
}
