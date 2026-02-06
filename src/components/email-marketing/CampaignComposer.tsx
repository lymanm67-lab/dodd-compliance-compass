import { useState, useEffect } from "react";
import DOMPurify from "dompurify";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { EMAIL_TEMPLATES, extractMergeTags, replaceMergeTags } from "@/lib/emailTemplates";
import { AudienceSelector, SelectedRecipient } from "./AudienceSelector";
import { useEmailCampaigns, EmailCampaign } from "@/hooks/useEmailCampaigns";
import { Send, Eye, Save, Clock, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CampaignComposerProps {
  editingCampaign?: EmailCampaign | null;
  onClose: () => void;
}

export function CampaignComposer({ editingCampaign, onClose }: CampaignComposerProps) {
  const [name, setName] = useState(editingCampaign?.name || "");
  const [templateId, setTemplateId] = useState(editingCampaign?.template_type || "custom");
  const [subject, setSubject] = useState(editingCampaign?.subject || "");
  const [bodyHtml, setBodyHtml] = useState(editingCampaign?.body_html || "");
  const [recipients, setRecipients] = useState<SelectedRecipient[]>([]);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const { createCampaign, updateCampaign, addRecipients, sendCampaign } = useEmailCampaigns();
  const { toast } = useToast();

  useEffect(() => {
    if (templateId && templateId !== "custom") {
      const template = EMAIL_TEMPLATES.find(t => t.id === templateId);
      if (template && !editingCampaign) {
        setSubject(template.subject);
        setBodyHtml(template.body_html);
      }
    }
  }, [templateId]);

  const mergeTags = extractMergeTags(bodyHtml + subject);

  const insertMergeTag = (tag: string) => {
    setBodyHtml(prev => prev + `{{${tag}}}`);
  };

  const previewHtml = replaceMergeTags(bodyHtml, {
    name: "John Smith",
    company: "ABC Agency",
    company_name: "FocusOS",
    sender_name: "Your Name",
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

  const handleSave = async (andSend: boolean = false) => {
    if (!name || !subject || !bodyHtml) {
      toast({ title: "Missing fields", description: "Please fill in campaign name, subject, and body.", variant: "destructive" });
      return;
    }
    if (andSend && recipients.length === 0) {
      toast({ title: "No recipients", description: "Please select an audience first.", variant: "destructive" });
      return;
    }

    setSaving(true);

    const campaignData = {
      name,
      subject,
      body_html: bodyHtml,
      template_type: templateId,
      audience_type: "mixed",
      audience_config: {},
      status: "draft" as const,
      scheduled_for: showSchedule && scheduleDate ? new Date(`${scheduleDate}T${scheduleTime || "09:00"}`).toISOString() : null,
    };

    let campaignId = editingCampaign?.id;

    if (editingCampaign) {
      await updateCampaign(editingCampaign.id, campaignData);
    } else {
      const created = await createCampaign(campaignData);
      if (!created) { setSaving(false); return; }
      campaignId = created.id;
    }

    if (campaignId && recipients.length > 0) {
      await addRecipients(campaignId, recipients.map(r => ({
        email: r.email,
        name: r.name,
        merge_data: r.merge_data,
      })));
    }

    if (andSend && campaignId) {
      await sendCampaign(campaignId);
    }

    setSaving(false);
    onClose();
  };

  const commonTags = ["name", "company", "company_name", "sender_name", "webinar_name", "content", "topic"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{editingCampaign ? "Edit Campaign" : "New Campaign"}</h2>
        <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Compose */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Campaign Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Campaign Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. February Newsletter" />
              </div>
              <div>
                <Label>Template</Label>
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EMAIL_TEMPLATES.map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        <div>
                          <span className="font-medium">{t.name}</span>
                          <span className="text-muted-foreground text-xs ml-2">{t.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subject Line</Label>
                <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Email subject..." />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>Email Body (HTML)</Label>
                  <div className="flex gap-1">
                    {commonTags.map(tag => (
                      <Button key={tag} variant="ghost" size="sm" className="h-6 text-[10px] px-2" onClick={() => insertMergeTag(tag)}>
                        {`{{${tag}}}`}
                      </Button>
                    ))}
                  </div>
                </div>
                <Textarea
                  value={bodyHtml}
                  onChange={e => setBodyHtml(e.target.value)}
                  className="min-h-[300px] font-mono text-xs"
                  placeholder="<div>Your email HTML...</div>"
                />
                {mergeTags.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Merge tags used:</span>
                    {mergeTags.map(t => <Badge key={t} variant="outline" className="text-[10px]">{`{{${t}}}`}</Badge>)}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={showSchedule} onCheckedChange={setShowSchedule} />
                <Label>Schedule for later</Label>
              </div>
              {showSchedule && (
                <div className="flex gap-2">
                  <Input type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} />
                  <Input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
                </div>
              )}
            </CardContent>
          </Card>

          <AudienceSelector onRecipientsChange={setRecipients} selectedCount={recipients.length} />
        </div>

        {/* Right: Preview + Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Eye className="h-4 w-4" /> Email Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-1 bg-white">
                <div className="p-3 border-b bg-muted/30">
                  <p className="text-xs"><strong>Subject:</strong> {replaceMergeTags(subject, { name: "John Smith", webinar_name: "Compliance 101", title: "Sample", topic: "Review" })}</p>
                </div>
                <div
                  className="p-4 min-h-[400px] text-sm"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(previewHtml, { ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'div', 'span', 'img', 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'hr', 'b', 'i', 'blockquote', 'pre', 'code'], ALLOWED_ATTR: ['href', 'style', 'src', 'alt', 'class', 'id', 'target', 'rel', 'width', 'height', 'colspan', 'rowspan'] }) }}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => handleSave(false)} disabled={saving}>
              <Save className="h-4 w-4 mr-2" /> Save Draft
            </Button>
            <Button className="flex-1" onClick={() => handleSave(true)} disabled={saving}>
              {showSchedule ? <Clock className="h-4 w-4 mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              {showSchedule ? "Schedule" : `Send to ${recipients.length} recipients`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
