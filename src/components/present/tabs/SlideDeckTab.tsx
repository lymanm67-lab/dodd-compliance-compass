import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Layers, Maximize2, ChevronLeft, ChevronRight, Pencil, Trash2, Plus,
  ImagePlus, StickyNote, X, ChevronDown, ChevronUp, Sparkles, Loader2,
  Type, Palette,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { SlideTemplate, SlideTemplateSlide } from "@/data/doddSlideTemplates";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function getSlideImageSuggestions(title: string, content: string): string[] {
  const text = `${title} ${content}`.toLowerCase();
  const suggestions: string[] = [];

  const rules: [RegExp, string][] = [
    [/corrective action|gap|remediat|deficien/, "Team reviewing corrective action plan on whiteboard with priority labels"],
    [/training|certif|onboard|orient/, "Diverse staff in professional training workshop with certificates"],
    [/compliance|audit|survey|inspect|regulat/, "Compliance officer reviewing checklist during facility inspection"],
    [/incident|report|investigat|ui|mni/, "Incident report form being completed on a clipboard"],
    [/isp|individual service plan|person.centered/, "Care team collaborating on an individual service plan"],
    [/medication|med admin|pharmacy|prescription/, "Medication administration record with organized pill dispensary"],
    [/health|safety|fire|emergency|evacuat/, "Emergency preparedness drill with safety equipment"],
    [/staff|workforce|recruit|retention|hire|dsp/, "Healthcare team group photo in professional setting"],
    [/budget|financ|revenue|billing|fund/, "Financial dashboard with charts showing budget allocation"],
    [/data|metric|kpi|dashboard|analyt|monitor/, "Modern data analytics dashboard with compliance metrics"],
    [/policy|procedure|handbook|manual|document/, "Professional policy manual open on a desk with highlighter"],
    [/rights|dignity|advocacy|choice|self.determ/, "Person with disability making choices with supportive staff"],
    [/communit|integrat|inclusion|outreach/, "Community integration event with diverse participants outdoors"],
    [/site|visit|prep|ready|survey|walk/, "Facility walk-through preparation with organized documentation"],
    [/leadership|governance|board|director|manage/, "Executive leadership meeting in modern boardroom"],
    [/quality|improvement|outcome|perform|measure/, "Quality improvement chart showing upward progress trend"],
  ];

  for (const [pattern, suggestion] of rules) {
    if (pattern.test(text)) suggestions.push(suggestion);
    if (suggestions.length >= 4) break;
  }

  // Fallback generic suggestions if none matched
  if (suggestions.length === 0) {
    suggestions.push(
      "Professional team collaboration in modern office",
      "DODD compliance documentation organized on desk",
      "Healthcare workers in a supportive care setting",
    );
  }

  return suggestions;
}

type ImageFit = "cover" | "contain" | "stretch";
type ImagePosition = "behind" | "front";

const FONT_COLORS = [
  { label: "Default", value: "" },
  { label: "White", value: "#ffffff" },
  { label: "Black", value: "#000000" },
  { label: "Blue", value: "#2563eb" },
  { label: "Red", value: "#dc2626" },
  { label: "Green", value: "#16a34a" },
  { label: "Yellow", value: "#ca8a04" },
  { label: "Purple", value: "#9333ea" },
];

export default function SlideDeckTab() {
  const [activeTemplate, setActiveTemplate] = useState<SlideTemplate | null>(null);
  const [editableSlides, setEditableSlides] = useState<SlideTemplateSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editingSlide, setEditingSlide] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editImageFit, setEditImageFit] = useState<ImageFit>("cover");
  const [editImagePosition, setEditImagePosition] = useState<ImagePosition>("behind");
  const [editFontSize, setEditFontSize] = useState(16);
  const [editTitleFontSize, setEditTitleFontSize] = useState(28);
  const [editFontColor, setEditFontColor] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [generatingImage, setGeneratingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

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
    setEditNotes(editableSlides[index].notes || "");
    setEditImageUrl(editableSlides[index].imageUrl || "");
    setEditImageFit((editableSlides[index] as any).imageFit || "cover");
    setEditImagePosition((editableSlides[index] as any).imagePosition || "behind");
    setEditFontSize((editableSlides[index] as any).fontSize || 16);
    setEditTitleFontSize((editableSlides[index] as any).titleFontSize || 28);
    setEditFontColor((editableSlides[index] as any).fontColor || "");
  };

  const saveEdit = () => {
    if (editingSlide === null) return;
    setEditableSlides(prev => prev.map((s, i) =>
      i === editingSlide
        ? { ...s, title: editTitle, content: editContent, notes: editNotes || undefined, imageUrl: editImageUrl || undefined, imageFit: editImageFit, imagePosition: editImagePosition, fontSize: editFontSize, titleFontSize: editTitleFontSize, fontColor: editFontColor }
        : s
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setEditImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setEditableSlides(prev => prev.map((s, i) => i === index ? { ...s, imageUrl: undefined } : s));
    if (editingSlide === index) setEditImageUrl("");
  };

  const updateNotes = (index: number, notes: string) => {
    setEditableSlides(prev => prev.map((s, i) => i === index ? { ...s, notes: notes || undefined } : s));
  };

  const handleAiGenerateImage = async () => {
    const prompt = aiPrompt.trim() || `Professional presentation slide image for: ${editTitle || "business presentation"}`;
    setGeneratingImage(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { prompt, size: "1920x1080", quality: "standard" },
      });
      if (error) throw error;
      if (data?.image_url) {
        setEditImageUrl(data.image_url);
        setAiPrompt("");
        toast.success("AI image generated!");
      } else {
        throw new Error(data?.error || "No image returned");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to generate image");
    } finally {
      setGeneratingImage(false);
    }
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
        <ScrollArea className="h-[560px] border rounded-lg p-2 bg-muted/30">
          <div className="space-y-2">
            {editableSlides.map((slide, i) => (
              <button
                key={i}
                onClick={() => { setCurrentIndex(i); setEditingSlide(null); }}
                className={cn(
                  "w-full text-left p-2 rounded-md transition-all text-xs",
                  i === currentIndex ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                )}
              >
                <div className="flex items-start gap-1">
                  <span className="font-mono text-[10px] opacity-60 mt-0.5">{i + 1}.</span>
                  <div className="min-w-0">
                    <span className="font-medium block truncate">{slide.title}</span>
                    {(slide.imageUrl || slide.notes) && (
                      <div className="flex items-center gap-1 mt-0.5 opacity-60">
                        {slide.imageUrl && <ImagePlus className="h-2.5 w-2.5" />}
                        {slide.notes && <StickyNote className="h-2.5 w-2.5" />}
                      </div>
                    )}
                  </div>
                </div>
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
            "min-h-[320px] flex flex-col justify-center p-8 relative overflow-hidden",
            current.layout === "title" && "bg-primary text-primary-foreground"
          )}>
            {/* Background image */}
            {current.imageUrl && editingSlide !== currentIndex && (current as any).imagePosition !== "front" && (
              <div className="absolute inset-0 z-0">
                <img
                  src={current.imageUrl}
                  alt=""
                  className={cn(
                    "w-full h-full opacity-70",
                    (current as any).imageFit === "stretch" ? "object-fill" :
                    (current as any).imageFit === "contain" ? "object-contain" : "object-cover"
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-background/20" />
              </div>
            )}

            <div className="relative z-10">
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
                    className="min-h-[100px] text-sm"
                    placeholder="Slide content"
                  />

                  {/* Image upload */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <ImagePlus className="h-3 w-3" /> Slide Image
                    </label>
                    {editImageUrl ? (
                      <div className="space-y-2">
                        <div className="relative inline-block">
                          <img
                            src={editImageUrl}
                            alt="Slide"
                            className={cn(
                              "max-h-40 rounded-md border",
                              editImageFit === "stretch" ? "w-full h-40 object-fill" :
                              editImageFit === "contain" ? "h-40 object-contain" : "h-40 object-cover"
                            )}
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-5 w-5 rounded-full"
                            onClick={() => setEditImageUrl("")}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-muted-foreground mr-1">Fit:</span>
                          {(["cover", "contain", "stretch"] as ImageFit[]).map((fit) => (
                            <button
                              key={fit}
                              type="button"
                              onClick={() => setEditImageFit(fit)}
                              className={cn(
                                "text-[10px] px-2 py-0.5 rounded-full border transition-colors capitalize",
                                editImageFit === fit
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-muted text-muted-foreground hover:bg-primary/10 border-transparent"
                              )}
                            >
                              {fit}
                            </button>
                          ))}
                          <span className="text-[10px] text-muted-foreground ml-2 mr-1">Layer:</span>
                          {(["behind", "front"] as ImagePosition[]).map((pos) => (
                            <button
                              key={pos}
                              type="button"
                              onClick={() => setEditImagePosition(pos)}
                              className={cn(
                                "text-[10px] px-2 py-0.5 rounded-full border transition-colors capitalize",
                                editImagePosition === pos
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-muted text-muted-foreground hover:bg-primary/10 border-transparent"
                              )}
                            >
                              {pos === "behind" ? "Behind Text" : "In Front"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1 text-xs"
                            onClick={() => imageInputRef.current?.click()}
                          >
                            <ImagePlus className="h-3 w-3" /> Upload
                          </Button>
                        </div>
                        <div className="flex gap-2 items-end">
                          <div className="flex-1">
                            <Input
                              value={aiPrompt}
                              onChange={(e) => setAiPrompt(e.target.value)}
                              placeholder="Describe the image you want..."
                              className="text-xs h-8"
                              disabled={generatingImage}
                              onKeyDown={(e) => e.key === "Enter" && !generatingImage && handleAiGenerateImage()}
                            />
                          </div>
                          <Button
                            size="sm"
                            className="gap-1 text-xs"
                            onClick={handleAiGenerateImage}
                            disabled={generatingImage}
                          >
                            {generatingImage ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                            {generatingImage ? "Generating..." : "AI Generate"}
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {getSlideImageSuggestions(editTitle, editContent).map((idea) => (
                            <button
                              key={idea}
                              type="button"
                              className="text-[10px] px-2 py-0.5 rounded-full bg-muted hover:bg-primary/10 hover:text-primary text-muted-foreground transition-colors"
                              onClick={() => { setAiPrompt(idea); }}
                              disabled={generatingImage}
                            >
                              {idea}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Font Size & Color Controls */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Type className="h-3 w-3" /> Font Size & Color
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">Title: {editTitleFontSize}px</span>
                        <Slider
                          value={[editTitleFontSize]}
                          onValueChange={(v) => setEditTitleFontSize(v[0])}
                          min={18}
                          max={56}
                          step={2}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-muted-foreground">Content: {editFontSize}px</span>
                        <Slider
                          value={[editFontSize]}
                          onValueChange={(v) => setEditFontSize(v[0])}
                          min={12}
                          max={36}
                          step={1}
                          className="w-full"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[10px] text-muted-foreground mr-1 flex items-center gap-0.5">
                        <Palette className="h-3 w-3" /> Color:
                      </span>
                      {FONT_COLORS.map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          title={c.label}
                          onClick={() => setEditFontColor(c.value)}
                          className={cn(
                            "h-5 w-5 rounded-full border-2 transition-all",
                            editFontColor === c.value ? "border-primary scale-110" : "border-muted hover:border-primary/50"
                          )}
                          style={{
                            backgroundColor: c.value || undefined,
                            backgroundImage: !c.value ? "linear-gradient(135deg, #888 25%, #ccc 75%)" : undefined,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <StickyNote className="h-3 w-3" /> Speaker Notes
                    </label>
                    <Textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="min-h-[60px] text-xs"
                      placeholder="Add speaker notes for this slide..."
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" onClick={saveEdit}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingSlide(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Image in front of text */}
                  {current.imageUrl && (current as any).imagePosition === "front" && (
                    <div className="flex justify-center mb-2">
                      <img
                        src={current.imageUrl}
                        alt=""
                        className={cn(
                          "max-h-48 rounded-lg border shadow-sm",
                          (current as any).imageFit === "stretch" ? "w-full object-fill" :
                          (current as any).imageFit === "contain" ? "object-contain" : "object-cover"
                        )}
                      />
                    </div>
                  )}
                  <h3
                    className={cn(
                      "font-bold",
                      current.layout === "title" ? "text-center" : ""
                    )}
                    style={{
                      fontSize: `${(current as any).titleFontSize || 28}px`,
                      color: (current as any).fontColor || undefined,
                    }}
                  >
                    {current.title}
                  </h3>
                  <div
                    className={cn(
                      "whitespace-pre-line",
                      current.layout === "title" ? "text-center opacity-90" : "text-muted-foreground"
                    )}
                    style={{
                      fontSize: `${(current as any).fontSize || 16}px`,
                      color: (current as any).fontColor || undefined,
                    }}
                  >
                    {current.content}
                  </div>
                  <Badge variant="outline" className="text-[10px] capitalize">{current.layout}</Badge>
                </div>
              )}
            </div>

            {/* Slide number */}
            <span className="absolute bottom-3 right-4 text-xs text-muted-foreground font-mono z-10">
              {currentIndex + 1} / {editableSlides.length}
            </span>
          </Card>

          {/* Speaker Notes panel */}
          {current.notes && editingSlide !== currentIndex && (
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="w-full text-left"
            >
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <StickyNote className="h-3.5 w-3.5" /> Speaker Notes
                  </span>
                  {showNotes ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
                {showNotes && (
                  <p className="text-xs text-muted-foreground mt-2 whitespace-pre-line">
                    {current.notes}
                  </p>
                )}
              </Card>
            </button>
          )}

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="outline" size="icon" className="h-8 w-8"
                disabled={currentIndex === 0}
                onClick={() => { setCurrentIndex(i => i - 1); setEditingSlide(null); }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline" size="icon" className="h-8 w-8"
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
                variant="ghost" size="sm"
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
