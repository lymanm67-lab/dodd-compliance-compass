import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEditMode } from "./EditModeContext";
import { useSiteContent, useSaveContent } from "@/hooks/useSiteContent";
import { uploadSiteImage, MAX_IMAGE_BYTES } from "./uploadSiteImage";

interface EditableImageProps {
  contentKey: string;
  /** Original hardcoded image URL — used whenever nothing is saved. */
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Renders the saved image URL with the original as fallback.
 * In admin edit mode a hover "Replace image" overlay uploads a new file.
 */
export function EditableImage({ contentKey, src, alt, className, imgClassName }: EditableImageProps) {
  const { editing } = useEditMode();
  const { get } = useSiteContent();
  const save = useSaveContent();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const url = get(contentKey, src);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("That file is not an image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Images must be 8 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const publicUrl = await uploadSiteImage(file);
      await save.mutateAsync({ key: contentKey, value: publicUrl, kind: "image" });
      toast.success("Image replaced");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const img = <img src={url} alt={alt} className={imgClassName} loading="lazy" />;

  if (!editing) {
    return className ? <span className={className}>{img}</span> : img;
  }

  return (
    <span className={cn("relative inline-block group", className)} title={contentKey}>
      {img}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="absolute inset-0 flex items-center justify-center gap-2 rounded-md bg-slate-900/70 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        {uploading ? "Uploading…" : "Replace image"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void handleFile(file);
        }}
      />
    </span>
  );
}
