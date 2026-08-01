import { supabase } from "@/integrations/supabase/client";

/** Public bucket already provisioned for this project. */
export const SITE_IMAGE_BUCKET = "email-assets";
export const SITE_IMAGE_PREFIX = "site-images";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Uploads an image to the public bucket and returns its public URL. */
export async function uploadSiteImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("That file is not an image.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 8 MB or smaller.");

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${SITE_IMAGE_PREFIX}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from(SITE_IMAGE_BUCKET)
    .upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) throw error;

  const { data } = supabase.storage.from(SITE_IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
