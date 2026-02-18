import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { doddSlideTemplates, SlideTemplate } from "@/data/doddSlideTemplates";
import { toast } from "sonner";
import {
  ShieldCheck, Users, GraduationCap, AlertTriangle, BarChart3,
  Scale, MapPin, Handshake, Receipt, Target, Copy, FileText, Layers,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  ShieldCheck, Users, GraduationCap, AlertTriangle, BarChart3,
  Scale, MapPin, Handshake, Receipt, Target,
};

const categoryColors: Record<string, string> = {
  compliance: "bg-destructive/10 text-destructive",
  operations: "bg-primary/10 text-primary",
  training: "bg-amber-500/10 text-amber-600",
  reporting: "bg-emerald-500/10 text-emerald-600",
  outreach: "bg-violet-500/10 text-violet-600",
};

export default function DODDTemplatesSection() {
  const [previewTemplate, setPreviewTemplate] = useState<SlideTemplate | null>(null);

  const handleUseTemplate = (template: SlideTemplate) => {
    // Switch to slide-deck tab
    window.dispatchEvent(new CustomEvent("switchPresentationTab", { detail: { tab: "slide-deck" } }));
    // Small delay to ensure tab is mounted before dispatching template
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("useSlideTemplate", { detail: { template } })
      );
    }, 50);
    toast.success(`"${template.title}" template loaded`);
    setPreviewTemplate(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-bold text-base flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          DODD Templates
        </h3>
        <p className="text-muted-foreground text-xs">
          Pre-built slide decks ready to customize for provider agencies
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {doddSlideTemplates.map((template) => {
          const Icon = iconMap[template.icon] || FileText;
          return (
            <Card
              key={template.id}
              className="group cursor-pointer hover:border-primary/40"
              onClick={() => setPreviewTemplate(template)}
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${categoryColors[template.category] || "bg-muted"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {template.slideCount} slides
                  </Badge>
                </div>
                <div>
                  <h4 className="font-semibold text-sm leading-tight">{template.title}</h4>
                  <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                    {template.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUseTemplate(template);
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Use Template
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewTemplate && iconMap[previewTemplate.icon] && (() => {
                const Icon = iconMap[previewTemplate.icon];
                return <Icon className="h-5 w-5 text-primary" />;
              })()}
              {previewTemplate?.title}
            </DialogTitle>
            <DialogDescription>{previewTemplate?.description}</DialogDescription>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{previewTemplate.slideCount} slides</Badge>
                <Badge variant="outline" className="capitalize">{previewTemplate.category}</Badge>
              </div>
              <ScrollArea className="max-h-[300px]">
                <div className="space-y-2">
                  {previewTemplate.slides.map((slide, i) => (
                    <div key={i} className="flex items-start gap-3 p-2 rounded-md bg-muted/50">
                      <span className="text-xs font-mono text-muted-foreground mt-0.5 w-5 text-right flex-shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{slide.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 whitespace-pre-line line-clamp-3">
                          {slide.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Button className="w-full gap-2" onClick={() => handleUseTemplate(previewTemplate)}>
                <Copy className="h-4 w-4" />
                Use This Template
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
