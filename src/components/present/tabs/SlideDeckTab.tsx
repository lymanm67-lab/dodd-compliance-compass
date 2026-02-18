import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Layers, Maximize2, ChevronLeft, ChevronRight, Pencil, Trash2, Plus } from "lucide-react";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { SlideTemplate, SlideTemplateSlide } from "@/data/doddSlideTemplates";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const layoutBg: Record<string, string> = {
  title: "bg-primary text-primary-foreground",
  content: "bg-card",
  "two-column": "bg-card",
  "image-left": "bg-card",
  chart: "bg-card",
  bullets: "bg-card",
};

export default function SlideDeckTab() {
  const [activeTemplate, setActiveTemplate] = useState<SlideTemplate | null>(null);
  const [editableSlides, setEditableSlides] = useState<SlideTemplateSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editingSlide, setEditingSlide] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.template) {
        const tmpl = detail.template as SlideTemplate;
        setActiveTemplate(tmpl);
        setEditableSlides([...tmpl.slides]);
        setCurrentIndex(0);
        setEditingSlide(null);
      }
    };
    window.addEventListener("useSlideTemplate", handler);
    return () => window.removeEventListener("useSlideTemplate", handler);
  }, []);

  const handleOpenDeck = () => {
    window.dispatchEvent(new CustomEvent("openSalesDeckAtSlide", { detail: { slideIndex: 0 } }));
  };

  const startEdit = (index: number) => {
    setEditingSlide(index);
    setEditTitle(editableSlides[index].title);
    setEditContent(editableSlides[index].content);
  };

  const saveEdit = () => {
    if (editingSlide === null) return;
    setEditableSlides(prev => prev.map((s, i) =>
      i === editingSlide ? { ...s, title: editTitle, content: editContent } : s
    ));
    setEditingSlide(null);
  };

  const deleteSlide = (index: number) => {
    setEditableSlides(prev => prev.filter((_, i) => i !== index));
    if (currentIndex >= editableSlides.length - 1) setCurrentIndex(Math.max(0, editableSlides.length - 2));
    setEditingSlide(null);
  };

  const addSlide = () => {
    const newSlide: SlideTemplateSlide = { title: "New Slide", content: "Add your content here", layout: "content" };
    setEditableSlides(prev => [...prev, newSlide]);
    setCurrentIndex(editableSlides.length);
  };

  const clearTemplate = () => {
    setActiveTemplate(null);
    setEditableSlides([]);
    setCurrentIndex(0);
    setEditingSlide(null);
  };

  // No template loaded — show default
  if (!activeTemplate || editableSlides.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            Slide Deck
          </h2>
          <p className="text-muted-foreground text-sm">
            View and present your compiled slide deck
          </p>
        </div>
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Layers className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Your Sales Deck</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                Select a template from the Slide Library or open the full slide deck viewer.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button onClick={handleOpenDeck} className="gap-2">
                <Maximize2 className="h-4 w-4" />
                Open Slide Deck
              </Button>
              <SalesDeckGenerator />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const current = editableSlides[currentIndex];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            {activeTemplate.title}
          </h2>
          <p className="text-muted-foreground text-xs">{activeTemplate.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{editableSlides.length} slides</Badge>
          <Button variant="outline" size="sm" onClick={clearTemplate}>Close</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4">
        {/* Thumbnail sidebar */}
        <ScrollArea className="h-[500px] border rounded-lg p-2 bg-muted/30">
          <div className="space-y-2">
            {editableSlides.map((slide, i) => (
              <button
                key={i}
                onClick={() => { setCurrentIndex(i); setEditingSlide(null); }}
                className={cn(
                  "w-full text-left p-2 rounded-md transition-all text-xs",
                  i === currentIndex
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <span className="font-mono text-[10px] opacity-60">{i + 1}.</span>{" "}
                <span className="font-medium">{slide.title}</span>
              </button>
            ))}
            <Button variant="ghost" size="sm" className="w-full gap-1 text-xs mt-1" onClick={addSlide}>
              <Plus className="h-3 w-3" /> Add Slide
            </Button>
          </div>
        </ScrollArea>

        {/* Main slide view */}
        <div className="space-y-3">
          {/* Slide preview */}
          <Card className={cn(
            "min-h-[350px] flex flex-col justify-center p-8 relative",
            current.layout === "title" && "bg-primary text-primary-foreground"
          )}>
            {editingSlide === currentIndex ? (
              <div className="space-y-3">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-lg font-bold"
                  placeholder="Slide title"
                />
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-[150px] text-sm"
                  placeholder="Slide content"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveEdit}>Save</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingSlide(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className={cn(
                  "text-2xl font-bold",
                  current.layout === "title" ? "text-center text-3xl" : ""
                )}>
                  {current.title}
                </h3>
                <div className={cn(
                  "whitespace-pre-line text-sm",
                  current.layout === "title"
                    ? "text-center opacity-90"
                    : "text-muted-foreground"
                )}>
                  {current.content}
                </div>
                <Badge variant="outline" className="text-[10px] capitalize">{current.layout}</Badge>
              </div>
            )}
            {/* Slide number */}
            <span className="absolute bottom-3 right-4 text-xs text-muted-foreground font-mono">
              {currentIndex + 1} / {editableSlides.length}
            </span>
          </Card>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={currentIndex === 0}
                onClick={() => { setCurrentIndex(i => i - 1); setEditingSlide(null); }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={currentIndex === editableSlides.length - 1}
                onClick={() => { setCurrentIndex(i => i + 1); setEditingSlide(null); }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-1">
              {editingSlide !== currentIndex && (
                <Button variant="ghost" size="sm" className="gap-1" onClick={() => startEdit(currentIndex)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-destructive hover:text-destructive"
                onClick={() => deleteSlide(currentIndex)}
                disabled={editableSlides.length <= 1}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
