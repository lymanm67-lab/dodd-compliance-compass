import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  LayoutTemplate,
  Search,
  Rocket,
  Mail,
  Zap,
  Users,
  FileText,
  AlertTriangle,
  BarChart3,
  Eye,
  Plus,
  X,
} from "lucide-react";
import {
  PROVIDER_EMAIL_TEMPLATES,
  ProviderEmailTemplate,
} from "@/lib/providerEmailTemplates";
import { ProviderTypeId } from "@/constants/providerTypes";

const CATEGORY_ICON: Record<string, React.ElementType> = {
  nurture: Rocket,
  recruitment: Users,
  compliance: AlertTriangle,
  engagement: Mail,
  operations: FileText,
  custom: BarChart3,
};

const CATEGORY_LABEL: Record<string, string> = {
  nurture: "Nurture",
  recruitment: "Recruitment",
  compliance: "Compliance",
  engagement: "Engagement",
  operations: "Operations",
  custom: "Custom",
};

const CATEGORY_COLOR: Record<string, string> = {
  nurture: "bg-blue-100 text-blue-700",
  recruitment: "bg-green-100 text-green-700",
  compliance: "bg-red-100 text-red-700",
  engagement: "bg-purple-100 text-purple-700",
  operations: "bg-slate-100 text-slate-700",
  custom: "bg-orange-100 text-orange-700",
};

interface EmailTemplatesManagerProps {
  onUseTemplate?: (template: {
    name: string;
    subject: string;
    template: string;
  }) => void;
}

export function EmailTemplatesManager({ onUseTemplate }: EmailTemplatesManagerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | "all">("all");
  const [previewTemplate, setPreviewTemplate] = useState<ProviderEmailTemplate | null>(null);

  const categories = Array.from(
    new Set(PROVIDER_EMAIL_TEMPLATES.map((t) => t.category))
  );

  const filtered = PROVIDER_EMAIL_TEMPLATES.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleUse = (t: ProviderEmailTemplate) => {
    onUseTemplate?.({
      name: t.name,
      subject: t.subject,
      template: t.id,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <LayoutTemplate className="h-5 w-5 text-primary" />
            Email Templates
          </h2>
          <p className="text-sm text-muted-foreground">
            {PROVIDER_EMAIL_TEMPLATES.length} templates available
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            className="h-9 text-xs"
            onClick={() => setSelectedCategory("all")}
          >
            All
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              className="h-9 text-xs whitespace-nowrap"
              onClick={() => setSelectedCategory(cat)}
            >
              {CATEGORY_LABEL[cat] || cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Template Grid */}
      {filtered.length === 1 ? (
        <div className="text-center py-12 text-muted-foreground">
          <LayoutTemplate className="h-8 w-8 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No templates match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => {
            const Icon = CATEGORY_ICON[t.category] || Mail;
            return (
              <Card key={t.id} className="hover:border-primary/40 transition-colors flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-1">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-sm font-semibold truncate">{t.name}</CardTitle>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`text-[10px] ${CATEGORY_COLOR[t.category] || ""}`}
                    >
                      {CATEGORY_LABEL[t.category] || t.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 flex-1 flex flex-col">
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2 flex-1">
                    {t.description}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate mb-3">
                    Subject: {t.subject}
                  </p>
                  <div className="flex gap-2 mt-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs flex-1"
                      onClick={() => setPreviewTemplate(t)}
                    >
                      <Eye className="h-3 w-3 mr-1" /> Preview
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs flex-1"
                      onClick={() => handleUse(t)}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Use
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Mail className="h-4 w-4 text-primary" />
              {previewTemplate?.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {previewTemplate?.description}
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto border rounded-md bg-white">
            {previewTemplate && (
              <div
                className="p-4"
                dangerouslySetInnerHTML={{
                  __html: previewTemplate.body_html
                    .replace(/\{\{name\}\}/g, "DeVaner")
                    .replace(/\{\{company_name\}\}/g, "Zion's Caregivers")
                    .replace(/\{\{cta_url\}\}/g, "https://focusosapp.com")
                    .replace(/\{\{trial_end_date\}\}/g, "June 4, 2026")
                    .replace(/\{\{month\}\}/g, "May")
                    .replace(/\{\{sender_name\}\}/g, "FocusOS Team")
                    .replace(/\{\{content\}\}/g, "[Your content here]")
                    .replace(/\{\{title\}\}/g, "[Your title here]")
                    .replace(/\{\{action_item\}\}/g, "[Your action item here]"),
                }}
              />
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewTemplate(null)}>
              <X className="h-3 w-3 mr-1" /> Close
            </Button>
            {previewTemplate && (
              <Button size="sm" onClick={() => handleUse(previewTemplate)}>
                <Plus className="h-3 w-3 mr-1" /> Use Template
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
