import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { WizardData } from "../CampaignWizard";
import { FileText, Mail, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
}

interface Suggestions {
  subjects: string[];
  previews: string[];
}

export function WizardStepDetails({ data, onChange }: Props) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);

  const generate = async () => {
    setLoading(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("suggest-campaign-copy", {
        body: {
          campaignName: data.name,
          templateId: data.templateId,
          fromName: data.fromName,
          bodyHtml: data.bodyHtml,
        },
      });
      if (error) throw error;
      if (res?.error) throw new Error(res.error);
      setSuggestions({ subjects: res.subjects || [], previews: res.previews || [] });
    } catch (e: any) {
      toast.error(e?.message || "Failed to generate suggestions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Campaign Details
        </h2>
        <p className="text-sm text-foreground mt-1">
          Set the basic information for your email campaign.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="campaign-name">Campaign Name *</Label>
            <Input
              id="campaign-name"
              value={data.name}
              onChange={e => onChange({ name: e.target.value })}
              placeholder="e.g., February Compliance Newsletter"
              className="mt-1"
            />
            <p className="text-[11px] text-muted-foreground mt-1">Internal name — recipients won't see this</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm flex items-center gap-2">
            <Mail className="h-4 w-4" /> Email Settings
          </CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={generate}
            disabled={loading}
            className="gap-1.5"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}
            {loading ? "Generating…" : "Suggest with AI"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="from-name">From Name</Label>
            <Input
              id="from-name"
              value={data.fromName}
              onChange={e => onChange({ fromName: e.target.value })}
              placeholder="FocusOS™"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="subject">Subject Line *</Label>
            <Input
              id="subject"
              value={data.subject}
              onChange={e => onChange({ subject: e.target.value })}
              placeholder="Your compelling subject line..."
              className="mt-1"
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-[11px] text-muted-foreground">Use merge tags: {"{{name}}"}, {"{{company}}"}</p>
              <p className={`text-[11px] ${data.subject.length > 60 ? "text-destructive" : "text-muted-foreground"}`}>
                {data.subject.length}/60
              </p>
            </div>
            {suggestions && suggestions.subjects.length > 0 && (
              <div className="mt-2 space-y-1.5 rounded-md border bg-muted/40 p-2">
                <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-primary" /> AI suggestions — click to use
                </p>
                {suggestions.subjects.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onChange({ subject: s })}
                    className="block w-full text-left text-xs px-2 py-1.5 rounded hover:bg-primary/10 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <Label htmlFor="preheader">Preview Text</Label>
            <Input
              id="preheader"
              value={data.preheader}
              onChange={e => onChange({ preheader: e.target.value })}
              placeholder="Text shown after the subject in inbox..."
              className="mt-1"
            />
            <p className="text-[11px] text-muted-foreground mt-1">Appears as a preview in some email clients</p>
            {suggestions && suggestions.previews.length > 0 && (
              <div className="mt-2 space-y-1.5 rounded-md border bg-muted/40 p-2">
                <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-primary" /> AI suggestions — click to use
                </p>
                {suggestions.previews.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onChange({ preheader: p })}
                    className="block w-full text-left text-xs px-2 py-1.5 rounded hover:bg-primary/10 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t">
            <div>
              <Label htmlFor="cc">CC (you'll get a copy)</Label>
              <Input
                id="cc"
                value={data.cc}
                onChange={e => onChange({ cc: e.target.value })}
                placeholder="me@example.com, boss@example.com"
                className="mt-1"
              />
              <p className="text-[11px] text-muted-foreground mt-1">Comma-separated. Visible to recipients.</p>
            </div>
            <div>
              <Label htmlFor="bcc">BCC (hidden)</Label>
              <Input
                id="bcc"
                value={data.bcc}
                onChange={e => onChange({ bcc: e.target.value })}
                placeholder="archive@example.com"
                className="mt-1"
              />
              <p className="text-[11px] text-muted-foreground mt-1">Comma-separated. Hidden from recipients.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

