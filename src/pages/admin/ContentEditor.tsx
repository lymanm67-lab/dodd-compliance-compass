import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, RotateCcw, Save, Search, Undo2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useSiteContent, useSaveContent, useResetContent } from "@/hooks/useSiteContent";
import { CONTENT_GROUPS, type ContentField } from "@/lib/siteContent";
import { uploadSiteImage } from "@/components/editor/uploadSiteImage";

function FieldRow({
  field,
  saved,
  draft,
  setDraft,
}: {
  field: ContentField;
  saved: string | undefined;
  draft: string | undefined;
  setDraft: (key: string, value: string | undefined) => void;
}) {
  const save = useSaveContent();
  const reset = useResetContent();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const current = draft ?? saved ?? field.defaultValue;
  const isEdited = typeof saved === "string" && saved !== field.defaultValue;
  const isDirty = draft !== undefined && draft !== (saved ?? field.defaultValue);

  const handleSave = async () => {
    try {
      await save.mutateAsync({ key: field.key, value: current, kind: field.kind });
      setDraft(field.key, undefined);
      toast.success(`Saved "${field.label}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleReset = async () => {
    try {
      await reset.mutateAsync(field.key);
      setDraft(field.key, undefined);
      toast.success("Reset to original");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadSiteImage(file);
      await save.mutateAsync({ key: field.key, value: url, kind: "image" });
      setDraft(field.key, undefined);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-foreground">{field.label}</span>
        {isEdited && <Badge variant="secondary">Edited</Badge>}
        {isDirty && <Badge className="bg-amber-500 text-slate-900 hover:bg-amber-500">Unsaved</Badge>}
        <code className="ml-auto text-[11px] text-muted-foreground">{field.key}</code>
      </div>

      {field.kind === "longtext" ? (
        <Textarea
          rows={4}
          value={current}
          onChange={(e) => setDraft(field.key, e.target.value)}
          className="text-foreground"
        />
      ) : (
        <Input
          value={current}
          onChange={(e) => setDraft(field.key, e.target.value)}
          className="text-foreground"
        />
      )}

      {field.kind === "image" && current ? (
        <img
          src={current}
          alt={field.label}
          className="max-h-32 rounded-md border border-border object-contain bg-muted"
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={handleSave} disabled={save.isPending} className="gap-1">
          {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setDraft(field.key, undefined)}
          disabled={!isDirty}
          className="gap-1"
        >
          <Undo2 className="h-3.5 w-3.5" />
          Discard
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleReset}
          disabled={reset.isPending || !isEdited}
          className="gap-1"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to original
        </Button>
        {field.kind === "image" && (
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="gap-1"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Upload
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleUpload(file);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function ContentEditor() {
  const { isAdmin, loading } = useAuth();
  const { overrides, isLoading } = useSiteContent();
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string | undefined>>({});

  const setDraft = (key: string, value: string | undefined) =>
    setDrafts((prev) => ({ ...prev, [key]: value }));

  const term = search.trim().toLowerCase();
  const groups = useMemo(() => {
    if (!term) return CONTENT_GROUPS;
    return CONTENT_GROUPS.map((g) => ({
      ...g,
      fields: g.fields.filter((f) => {
        const current = overrides[f.key] ?? f.defaultValue;
        return (
          f.label.toLowerCase().includes(term) ||
          f.key.toLowerCase().includes(term) ||
          current.toLowerCase().includes(term)
        );
      }),
    })).filter((g) => g.fields.length > 0);
  }, [term, overrides]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Admins only</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            You need administrator access to edit site content.
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeGroups = groups.length > 0 ? groups : [];

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Content Editor</h1>
        <p className="text-muted-foreground">
          Change headlines, paragraphs, button labels, links, and images without touching code.
          Empty values fall back to the original wording.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Scheduled &amp; database-driven content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Some content isn&apos;t plain copy — webinar dates, sessions, speakers and case studies live in
            the database and have their own editors:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button asChild size="sm" variant="outline">
              <a href="/admin/funded-and-ready">Webinar series — dates &amp; sessions</a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="/admin/funded-and-ready/reminders">Webinar reminders</a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="/admin/case-studies">Case studies</a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by label or current wording…"
          className="pl-9 text-foreground"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading content…
        </div>
      ) : activeGroups.length === 0 ? (
        <p className="text-muted-foreground">No fields match “{search}”.</p>
      ) : (
        <Tabs defaultValue={activeGroups[0].id} key={activeGroups[0].id}>
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            {activeGroups.map((g) => (
              <TabsTrigger key={g.id} value={g.id}>
                {g.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {activeGroups.map((g) => (
            <TabsContent key={g.id} value={g.id} className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground">{g.description}</p>
              {g.fields.map((f) => (
                <FieldRow
                  key={f.key}
                  field={f}
                  saved={overrides[f.key]}
                  draft={drafts[f.key]}
                  setDraft={setDraft}
                />
              ))}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
