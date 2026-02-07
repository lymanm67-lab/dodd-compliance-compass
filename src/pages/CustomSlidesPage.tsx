import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useCustomSlides, CustomSlide } from "@/hooks/useCustomSlides";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Image, Presentation, ExternalLink, Play, Trash2, Loader2, Pencil, Share2, Check, X, Plus, Square, CheckSquare } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SlideLibraryTTS } from "@/components/slides/SlideLibraryTTS";
import { Checkbox } from "@/components/ui/checkbox";

function getFileIcon(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pptx")) return Presentation;
  if (lower.endsWith(".pdf")) return FileText;
  return Image;
}

function getFileType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pptx")) return "PowerPoint";
  if (lower.endsWith(".pdf")) return "PDF";
  const ext = fileName.split(".").pop()?.toUpperCase() || "Image";
  return ext;
}

function getTypeBadgeVariant(fileName: string): "default" | "secondary" | "outline" {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pptx")) return "default";
  if (lower.endsWith(".pdf")) return "secondary";
  return "outline";
}

export default function CustomSlidesPage() {
  const { customSlides, isLoading, isUploading, uploadSlides, deleteSlide, updateTitle } = useCustomSlides();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [activeSlideId, setActiveSlideId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadSlides(e.target.files);
      e.target.value = "";
    }
  };

  const handleOpenViewer = (slide: CustomSlide) => {
    if (selectionMode) {
      toggleSelection(slide.id);
      return;
    }
    const customIndex = customSlides.findIndex(s => s.id === slide.id);
    if (customIndex === -1) return;
    setActiveSlideId(slide.id);
    window.dispatchEvent(new CustomEvent("openSalesDeckAtSlide", { detail: { slideIndex: customIndex, customOnly: true } }));
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddToDeck = () => {
    const selected = customSlides.filter(s => selectedIds.has(s.id));
    if (selected.length === 0) return;
    window.dispatchEvent(new CustomEvent("addPresentationsToDeck", { detail: { slides: selected } }));
    toast.success(`${selected.length} file${selected.length > 1 ? "s" : ""} added to Sales Deck`);
    setSelectedIds(new Set());
    setSelectionMode(false);
  };

  const handleOpenExternal = (slide: CustomSlide) => {
    window.open(slide.publicUrl, "_blank");
  };

  const handleShare = (slide: CustomSlide) => {
    navigator.clipboard.writeText(slide.publicUrl).then(() => {
      toast.success("Link copied to clipboard!");
    }).catch(() => {
      toast.error("Failed to copy link.");
    });
  };

  const handleStartEdit = (slide: CustomSlide, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(slide.id);
    setEditValue(slide.title || slide.file_name);
  };

  const handleSaveEdit = async (slideId: string) => {
    if (editValue.trim()) {
      await updateTitle(slideId, editValue.trim());
    }
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  return (
    <>
      <Helmet>
        <title>My Slide Library | FocusOS</title>
      </Helmet>

      <div className="container max-w-4xl py-6 sm:py-8 space-y-6 px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">My Slide Library</h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">
              Upload and manage custom slides
            </p>
          </div>
          <div className="flex items-center gap-2">
            {customSlides.length > 0 && (
              <Button
                variant={selectionMode ? "secondary" : "outline"}
                size="sm"
                onClick={() => {
                  setSelectionMode(!selectionMode);
                  if (selectionMode) setSelectedIds(new Set());
                }}
              >
                {selectionMode ? <CheckSquare className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {selectionMode ? "Cancel" : "Add to Deck"}
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pptx,.pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/pdf"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
            <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
              {isUploading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </div>

        {/* TTS Instructions */}
        <SlideLibraryTTS />


        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {/* Empty state */}
        {!isLoading && customSlides.length === 0 && (
          <Card className="flex flex-col items-center justify-center py-16 px-4 text-center border-dashed">
            <Presentation className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="font-semibold text-lg mb-1">No slides uploaded yet</h3>
            <p className="text-muted-foreground text-sm mb-4 max-w-md">
              Upload PowerPoint decks, PDFs, or images to add them to your presentation library.
            </p>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Your First Slide
            </Button>
          </Card>
        )}

        {/* Slide pills / cards */}
        {!isLoading && customSlides.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {customSlides.length} file{customSlides.length !== 1 ? "s" : ""} • {selectionMode ? "Select files to add to deck" : "Click to view"}
            </p>
            <div className="grid gap-3">
              {customSlides.map((slide) => {
                const FileIcon = getFileIcon(slide.file_name);
                const fileType = getFileType(slide.file_name);
                const badgeVariant = getTypeBadgeVariant(slide.file_name);
                const isEditing = editingId === slide.id;
                const isActive = activeSlideId === slide.id;
                const isSelected = selectedIds.has(slide.id);

                return (
                  <Card
                    key={slide.id}
                    className={cn(
                      "p-3 sm:p-4 cursor-pointer transition-all hover:shadow-md hover:border-primary/40 group overflow-hidden",
                      isActive && "border-primary/60 bg-primary/5",
                      selectionMode && isSelected && "border-primary bg-primary/10 ring-1 ring-primary/30"
                    )}
                    onClick={() => !isEditing && handleOpenViewer(slide)}
                  >
                    <div className="flex items-center gap-3 min-w-0 w-full overflow-hidden">
                      {/* Checkbox in selection mode */}
                      {selectionMode && (
                        <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleSelection(slide.id)}
                          />
                        </div>
                      )}
                      {/* Icon */}
                      <div className="flex-shrink-0 h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 overflow-hidden">
                        {isEditing ? (
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Input
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="h-8 text-sm"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveEdit(slide.id);
                                if (e.key === "Escape") handleCancelEdit();
                              }}
                            />
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSaveEdit(slide.id)}>
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleCancelEdit}>
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0 max-w-full">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <p className="font-medium text-sm sm:text-base truncate shrink min-w-0">{slide.title || slide.file_name}</p>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="text-xs px-2 py-1">
                                  {slide.title || slide.file_name}
                                </TooltipContent>
                              </Tooltip>
                              <Badge variant={badgeVariant} className="text-[10px] flex-shrink-0 whitespace-nowrap">
                                {fileType}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              Uploaded {format(new Date(slide.created_at), "MMM d, yyyy")}
                            </p>
                          </>
                        )}
                      </div>

                      {/* Actions - desktop */}
                      <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="View Slides"
                          onClick={(e) => { e.stopPropagation(); handleOpenViewer(slide); }}>
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Open Externally"
                          onClick={(e) => { e.stopPropagation(); handleOpenExternal(slide); }}>
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Edit Title"
                          onClick={(e) => handleStartEdit(slide, e)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Share Link"
                          onClick={(e) => { e.stopPropagation(); handleShare(slide); }}>
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete"
                          onClick={(e) => { e.stopPropagation(); deleteSlide(slide); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Actions - mobile */}
                    <div className="flex sm:hidden items-center gap-1 mt-2 ml-12 border-t pt-2 border-border/50">
                      <Button variant="ghost" size="icon" className="h-7 w-7" title="View"
                        onClick={(e) => { e.stopPropagation(); handleOpenViewer(slide); }}>
                        <Play className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" title="Open"
                        onClick={(e) => { e.stopPropagation(); handleOpenExternal(slide); }}>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" title="Edit"
                        onClick={(e) => handleStartEdit(slide, e)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" title="Share"
                        onClick={(e) => { e.stopPropagation(); handleShare(slide); }}>
                        <Share2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" title="Delete"
                        onClick={(e) => { e.stopPropagation(); deleteSlide(slide); }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating Add to Deck bar */}
        {selectionMode && selectedIds.size > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-primary text-primary-foreground rounded-full px-6 py-3 shadow-lg flex items-center gap-3 animate-in slide-in-from-bottom-4">
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <Button
              size="sm"
              variant="secondary"
              className="rounded-full"
              onClick={handleAddToDeck}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add to Deck
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
