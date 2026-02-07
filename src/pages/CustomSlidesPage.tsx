import { useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useCustomSlides, CustomSlide } from "@/hooks/useCustomSlides";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Image, Presentation, ExternalLink, Play, Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { SALES_DECK_SLIDES } from "@/components/sales/SalesDeckSlides";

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
  const { customSlides, isLoading, isUploading, uploadSlides, deleteSlide } = useCustomSlides();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadSlides(e.target.files);
      e.target.value = "";
    }
  };

  const handleOpenInDeck = (slideIndex: number) => {
    // Dispatch custom event to open deck at specific slide
    const deckIndex = SALES_DECK_SLIDES.length + slideIndex;
    window.dispatchEvent(new CustomEvent("openSalesDeckAtSlide", { detail: { slideIndex: deckIndex } }));
  };

  const handleOpenExternal = (slide: CustomSlide) => {
    window.open(slide.publicUrl, "_blank");
  };

  return (
    <>
      <Helmet>
        <title>My Slide Library | FocusOS</title>
      </Helmet>

      <div className="container max-w-4xl py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Slide Library</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Upload and manage custom slides for your presentations
            </p>
          </div>
          <div>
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
              {isUploading ? "Uploading..." : "Upload Files"}
            </Button>
          </div>
        </div>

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
              Upload PowerPoint decks, PDFs, or images to add them to your presentation library. They'll appear as custom slides at the end of your Sales Deck.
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
              {customSlides.length} file{customSlides.length !== 1 ? "s" : ""} • Click to jump to that slide in the Sales Deck
            </p>
            <div className="grid gap-3">
              {customSlides.map((slide, index) => {
                const FileIcon = getFileIcon(slide.file_name);
                const fileType = getFileType(slide.file_name);
                const badgeVariant = getTypeBadgeVariant(slide.file_name);

                return (
                  <Card
                    key={slide.id}
                    className={cn(
                      "flex items-center gap-4 p-4 cursor-pointer transition-all hover:shadow-md hover:border-primary/40 group"
                    )}
                    onClick={() => handleOpenInDeck(index)}
                  >
                    {/* Icon */}
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileIcon className="h-5 w-5 text-primary" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{slide.title || slide.file_name}</p>
                        <Badge variant={badgeVariant} className="text-[10px] flex-shrink-0">
                          {fileType}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {slide.file_name} • Uploaded {format(new Date(slide.created_at), "MMM d, yyyy")}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="View in Deck"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInDeck(index);
                        }}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="Open Externally"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenExternal(slide);
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        title="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSlide(slide);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
