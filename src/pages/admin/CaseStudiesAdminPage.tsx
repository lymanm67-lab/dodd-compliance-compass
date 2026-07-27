import { useState } from "react";
import { Plus, Pencil, Trash2, Star, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RoleGate } from "@/components/RoleGate";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { useAllCaseStudies, type CaseStudy, type ResultMetric } from "@/hooks/useCaseStudies";
import { SEOHead } from "@/components/SEOHead";

type Draft = Partial<CaseStudy> & { metricsText?: string };

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseMetrics(text: string): ResultMetric[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [value, ...rest] = line.split("|");
      return { value: (value ?? "").trim(), label: rest.join("|").trim() };
    })
    .filter((m) => m.value && m.label);
}

function metricsToText(metrics: ResultMetric[]) {
  return metrics.map((m) => `${m.value} | ${m.label}`).join("\n");
}

export default function CaseStudiesAdminPage() {
  const { data: studies = [], isLoading, saveCaseStudy, deleteCaseStudy } = useAllCaseStudies();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({});

  const startNew = () => {
    setDraft({ is_published: false, is_featured: false, display_order: 0, metricsText: "" });
    setOpen(true);
  };

  const startEdit = (study: CaseStudy) => {
    setDraft({ ...study, metricsText: metricsToText(study.result_metrics) });
    setOpen(true);
  };

  const handleSave = () => {
    if (!draft.agency_name || !draft.headline) return;
    saveCaseStudy.mutate(
      {
        ...draft,
        slug: draft.slug?.trim() || slugify(draft.agency_name),
        agency_name: draft.agency_name,
        headline: draft.headline,
        result_metrics: parseMetrics(draft.metricsText ?? ""),
      } as any,
      { onSuccess: () => setOpen(false) }
    );
  };

  const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <RoleGate
      allowed={["admin"]}
      fallback={
        <div className="p-8 text-center text-muted-foreground">
          You need administrator access to manage case studies.
        </div>
      }
    >
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <SEOHead title="Manage Case Studies" noIndex />

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Case Studies</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Published stories power /case-studies and the comparison pages.
            </p>
          </div>
          <Button onClick={startNew}>
            <Plus className="mr-2 h-4 w-4" />
            New case study
          </Button>
        </div>

        <div className="mt-6 space-y-3">
          {isLoading ? (
            <InlineLoadingState message="Loading case studies" />
          ) : studies.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-10 text-center text-muted-foreground text-sm">
                No case studies yet. Create your first one to start showing proof on the marketing
                pages.
              </CardContent>
            </Card>
          ) : (
            studies.map((study) => (
              <Card key={study.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <CardTitle className="text-base">{study.headline}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {study.agency_name}
                        {study.provider_type ? ` · ${study.provider_type}` : ""}
                        {study.county ? ` · ${study.county}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {study.is_featured && (
                        <Badge variant="secondary" className="gap-1">
                          <Star className="h-3 w-3" /> Featured
                        </Badge>
                      )}
                      <Badge variant={study.is_published ? "default" : "secondary"} className="gap-1">
                        {study.is_published ? (
                          <>
                            <Eye className="h-3 w-3" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Draft
                          </>
                        )}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex items-center gap-2 pt-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(study)}>
                    <Pencil className="mr-1 h-3 w-3" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteCaseStudy.mutate(study.id)}
                  >
                    <Trash2 className="mr-1 h-3 w-3" />
                    Delete
                  </Button>
                  <span className="text-xs text-muted-foreground ml-auto">/{study.slug}</span>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{draft.id ? "Edit case study" : "New case study"}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="agency">Agency name</Label>
                  <Input
                    id="agency"
                    value={draft.agency_name ?? ""}
                    onChange={(e) => set({ agency_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="slug">URL slug</Label>
                  <Input
                    id="slug"
                    placeholder="auto-generated from agency name"
                    value={draft.slug ?? ""}
                    onChange={(e) => set({ slug: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="ptype">Provider type</Label>
                  <Input
                    id="ptype"
                    value={draft.provider_type ?? ""}
                    onChange={(e) => set({ provider_type: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="county">County</Label>
                  <Input
                    id="county"
                    value={draft.county ?? ""}
                    onChange={(e) => set({ county: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="headline">Headline</Label>
                <Input
                  id="headline"
                  value={draft.headline ?? ""}
                  onChange={(e) => set({ headline: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="challenge">Challenge</Label>
                <Textarea
                  id="challenge"
                  rows={3}
                  value={draft.challenge ?? ""}
                  onChange={(e) => set({ challenge: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="solution">What they did</Label>
                <Textarea
                  id="solution"
                  rows={3}
                  value={draft.solution ?? ""}
                  onChange={(e) => set({ solution: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="outcome">Outcome</Label>
                <Textarea
                  id="outcome"
                  rows={3}
                  value={draft.outcome ?? ""}
                  onChange={(e) => set({ outcome: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="metrics">Result metrics (one per line: value | label)</Label>
                <Textarea
                  id="metrics"
                  rows={3}
                  placeholder={"98% | mock audit score\n0 | citations at site visit"}
                  value={draft.metricsText ?? ""}
                  onChange={(e) => set({ metricsText: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="quote">Quote</Label>
                <Textarea
                  id="quote"
                  rows={3}
                  value={draft.quote_text ?? ""}
                  onChange={(e) => set({ quote_text: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="qauthor">Quote author</Label>
                  <Input
                    id="qauthor"
                    value={draft.quote_author ?? ""}
                    onChange={(e) => set({ quote_author: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="qtitle">Author title</Label>
                  <Input
                    id="qtitle"
                    value={draft.quote_title ?? ""}
                    onChange={(e) => set({ quote_title: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 flex-wrap pt-2">
                <div className="flex items-center gap-2">
                  <Switch
                    id="published"
                    checked={!!draft.is_published}
                    onCheckedChange={(v) => set({ is_published: v })}
                  />
                  <Label htmlFor="published">Published</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="featured"
                    checked={!!draft.is_featured}
                    onCheckedChange={(v) => set({ is_featured: v })}
                  />
                  <Label htmlFor="featured">Featured</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="order">Order</Label>
                  <Input
                    id="order"
                    type="number"
                    className="w-24"
                    value={draft.display_order ?? 0}
                    onChange={(e) => set({ display_order: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!draft.agency_name || !draft.headline || saveCaseStudy.isPending}
              >
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleGate>
  );
}
