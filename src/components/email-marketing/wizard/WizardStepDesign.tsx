import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DOMPurify from "dompurify";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WizardData } from "../CampaignWizard";
import { replaceMergeTags, extractMergeTags } from "@/lib/emailTemplates";
import { Code, Eye, Wand2 } from "lucide-react";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
}

const COMMON_TAGS = ["name", "company", "company_name", "sender_name", "webinar_name", "content", "topic"];

export function WizardStepDesign({ data, onChange }: Props) {
  const mergeTags = extractMergeTags(data.bodyHtml + data.subject);

  const previewHtml = replaceMergeTags(data.bodyHtml, {
    name: "John Smith",
    company: "ABC Agency",
    company_name: "FocusOS™",
    sender_name: data.fromName || "Your Name",
    webinar_name: "Compliance 101",
    month: "February",
    title: "Sample Title",
    content: "Sample content goes here...",
    topic: "Compliance Review",
    action_item: "Review the attached document",
    next_step_1: "Schedule follow-up call",
    next_step_2: "Complete assessment",
    replay_url: "#",
    key_takeaways: "Key points from the webinar...",
  });

  const insertTag = (tag: string) => {
    onChange({ bodyHtml: data.bodyHtml + `{{${tag}}}` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-primary" />
          Design Your Email
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Customize the email content and preview how it will look.
        </p>
      </div>

      <Tabs defaultValue="editor" className="w-full">
        <TabsList>
          <TabsTrigger value="editor" className="gap-1.5">
            <Code className="h-3.5 w-3.5" /> Editor
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">HTML Editor</CardTitle>
                <div className="flex gap-1 flex-wrap">
                  {COMMON_TAGS.map(tag => (
                    <Button
                      key={tag}
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] px-2"
                      onClick={() => insertTag(tag)}
                    >
                      {`{{${tag}}}`}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={data.bodyHtml}
                onChange={e => onChange({ bodyHtml: e.target.value })}
                className="min-h-[400px] font-mono text-xs"
                placeholder="<div>Your email HTML...</div>"
              />
              {mergeTags.length > 0 && (
                <div className="flex gap-1 mt-3 flex-wrap items-center">
                  <span className="text-xs text-muted-foreground">Merge tags used:</span>
                  {mergeTags.map(t => (
                    <Badge key={t} variant="outline" className="text-[10px]">
                      {`{{${t}}}`}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="max-w-[600px] mx-auto">
                <div className="border rounded-lg overflow-hidden shadow-sm">
                  {/* Email header bar */}
                  <div className="bg-muted/50 p-3 border-b space-y-1">
                    <div className="text-xs"><span className="text-muted-foreground">From:</span> <span className="font-medium">{data.fromName}</span></div>
                    <div className="text-xs"><span className="text-muted-foreground">Subject:</span> <span className="font-medium">{replaceMergeTags(data.subject, { name: "John Smith", webinar_name: "Compliance 101", title: "Sample", topic: "Review" })}</span></div>
                    {data.preheader && (
                      <div className="text-xs text-muted-foreground">{data.preheader}</div>
                    )}
                  </div>
                  {/* Email body */}
                  <div
                    className="p-6 bg-white min-h-[400px]"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(previewHtml, { ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'div', 'span', 'img', 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'hr', 'b', 'i', 'blockquote', 'pre', 'code'], ALLOWED_ATTR: ['href', 'style', 'src', 'alt', 'class', 'id', 'target', 'rel', 'width', 'height', 'colspan', 'rowspan'] }) }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
