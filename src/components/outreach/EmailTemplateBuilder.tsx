import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Copy, Trash2, Mail, Eye, Save, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/contexts/DemoContext";

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  variables: string[];
}

const MERGE_VARIABLES = [
  { token: "{{first_name}}", label: "First Name" },
  { token: "{{last_name}}", label: "Last Name" },
  { token: "{{company}}", label: "Company" },
  { token: "{{email}}", label: "Email" },
  { token: "{{phone}}", label: "Phone" },
  { token: "{{date}}", label: "Current Date" },
  { token: "{{agency_name}}", label: "Your Agency Name" },
];

const DEMO_TEMPLATES: EmailTemplate[] = [
  {
    id: "1",
    name: "Initial Outreach",
    subject: "Quick question about {{company}}'s compliance needs",
    body: "Hi {{first_name}},\n\nI noticed {{company}} provides home and community-based services in Ohio. I wanted to reach out because we help providers like you stay ahead of DODD compliance requirements.\n\nWould you be open to a quick 15-minute call this week to discuss how we can help streamline your compliance workflows?\n\nBest regards,\n{{agency_name}}",
    category: "outreach",
    variables: ["first_name", "company", "agency_name"],
  },
  {
    id: "2",
    name: "Follow-Up Reminder",
    subject: "Following up - compliance support for {{company}}",
    body: "Hi {{first_name}},\n\nI reached out last week about helping {{company}} with compliance. I understand you're busy, so I'll keep this brief.\n\nWe've helped over 50 Ohio providers reduce audit findings by 60%. Would a quick call be helpful?\n\nBest,\n{{agency_name}}",
    category: "outreach",
    variables: ["first_name", "company", "agency_name"],
  },
  {
    id: "3",
    name: "Appointment Reminder",
    subject: "Reminder: Your consultation is coming up",
    body: "Hi {{first_name}},\n\nThis is a friendly reminder that your consultation is scheduled for {{date}}. Please have any relevant compliance documents ready.\n\nLooking forward to speaking with you!\n\n{{agency_name}}",
    category: "reminder",
    variables: ["first_name", "date", "agency_name"],
  },
  {
    id: "4",
    name: "Document Request",
    subject: "Action needed: Missing compliance documents",
    body: "Hi {{first_name}},\n\nWe noticed that {{company}} has some compliance documents that are due for renewal. To avoid any gaps in your compliance status, please submit the following at your earliest convenience:\n\n• Updated policies & procedures\n• Staff training records\n• Incident report summaries\n\nPlease reply to this email or upload them through our portal.\n\nThank you,\n{{agency_name}}",
    category: "notification",
    variables: ["first_name", "company", "agency_name"],
  },
];

const CATEGORIES = [
  { value: "outreach", label: "Outreach" },
  { value: "reminder", label: "Reminder" },
  { value: "notification", label: "Notification" },
  { value: "onboarding", label: "Onboarding" },
  { value: "follow_up", label: "Follow-Up" },
];

export function EmailTemplateBuilder() {
  const { toast } = useToast();
  const { isDemoMode } = useDemo();
  const [templates, setTemplates] = useState<EmailTemplate[]>(isDemoMode ? DEMO_TEMPLATES : []);
  const [showCreate, setShowCreate] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [newTemplate, setNewTemplate] = useState({ name: "", subject: "", body: "", category: "outreach" });

  const insertVariable = (token: string) => {
    setNewTemplate(p => ({ ...p, body: p.body + token }));
  };

  const createTemplate = () => {
    if (!newTemplate.name || !newTemplate.subject || !newTemplate.body) {
      toast({ title: "Missing fields", description: "Please fill in name, subject, and body.", variant: "destructive" });
      return;
    }
    const vars = MERGE_VARIABLES.filter(v => newTemplate.body.includes(v.token) || newTemplate.subject.includes(v.token)).map(v => v.token);
    const template: EmailTemplate = {
      id: crypto.randomUUID(),
      name: newTemplate.name,
      subject: newTemplate.subject,
      body: newTemplate.body,
      category: newTemplate.category,
      variables: vars,
    };
    setTemplates(p => [...p, template]);
    setNewTemplate({ name: "", subject: "", body: "", category: "outreach" });
    setShowCreate(false);
    toast({ title: "Template created", description: `"${template.name}" is ready to use in your sequences.` });
  };

  const deleteTemplate = (id: string) => {
    setTemplates(p => p.filter(t => t.id !== id));
    toast({ title: "Template deleted" });
  };

  const duplicateTemplate = (template: EmailTemplate) => {
    const copy = { ...template, id: crypto.randomUUID(), name: `${template.name} (Copy)` };
    setTemplates(p => [...p, copy]);
    toast({ title: "Template duplicated" });
  };

  const previewBody = (template: EmailTemplate) => {
    return template.body
      .replace(/\{\{first_name\}\}/g, "Sarah")
      .replace(/\{\{last_name\}\}/g, "Mitchell")
      .replace(/\{\{company\}\}/g, "Sunrise Home Care")
      .replace(/\{\{email\}\}/g, "sarah@sunrisehc.com")
      .replace(/\{\{phone\}\}/g, "+1 (555) 123-4567")
      .replace(/\{\{date\}\}/g, new Date().toLocaleDateString())
      .replace(/\{\{agency_name\}\}/g, "Focused Driven Compliance");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Email Templates</h3>
          <p className="text-sm text-muted-foreground">Create and customize email templates for your outreach sequences, reminders, and notifications.</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> New Template</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Email Template</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Template Name</Label>
                  <Input value={newTemplate.name} onChange={e => setNewTemplate(p => ({ ...p, name: e.target.value }))} placeholder="e.g., Initial Outreach" />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={newTemplate.category} onValueChange={v => setNewTemplate(p => ({ ...p, category: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Subject Line</Label>
                <Input value={newTemplate.subject} onChange={e => setNewTemplate(p => ({ ...p, subject: e.target.value }))} placeholder="Quick question about {{company}}'s needs" />
                <p className="text-xs text-muted-foreground mt-1">Use merge variables like {"{{first_name}}"} for personalization.</p>
              </div>
              <div>
                <Label>Merge Variables</Label>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {MERGE_VARIABLES.map(v => (
                    <Button key={v.token} type="button" variant="outline" size="sm" className="text-xs h-7 gap-1" onClick={() => insertVariable(v.token)}>
                      <Plus className="h-3 w-3" /> {v.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Email Body</Label>
                <Textarea value={newTemplate.body} onChange={e => setNewTemplate(p => ({ ...p, body: e.target.value }))} rows={10} placeholder="Write your email template here..." className="font-mono text-sm" />
              </div>
              <Button onClick={createTemplate} className="w-full gap-2"><Save className="h-4 w-4" /> Save Template</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No templates yet. Create your first email template to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {templates.map(template => (
            <Card key={template.id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">{template.name}</CardTitle>
                  <Badge variant="outline" className="text-xs">{CATEGORIES.find(c => c.value === template.category)?.label}</Badge>
                </div>
                <CardDescription className="text-xs truncate">{template.subject}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-line">{template.body}</p>
                {template.variables.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {template.variables.map(v => <Badge key={v} variant="secondary" className="text-[10px]">{v}</Badge>)}
                  </div>
                )}
                <div className="flex gap-1 pt-1">
                  <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => setPreviewTemplate(template)}>
                    <Eye className="h-3 w-3" /> Preview
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => duplicateTemplate(template)}>
                    <Copy className="h-3 w-3" /> Duplicate
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-destructive" onClick={() => deleteTemplate(template.id)}>
                    <Trash2 className="h-3 w-3" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Template Preview</DialogTitle></DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">Subject:</p>
                <p className="font-medium text-sm">{previewTemplate.subject.replace(/\{\{company\}\}/g, "Sunrise Home Care").replace(/\{\{first_name\}\}/g, "Sarah")}</p>
              </div>
              <div className="p-4 bg-background border rounded-lg whitespace-pre-line text-sm">
                {previewBody(previewTemplate)}
              </div>
              <p className="text-xs text-muted-foreground text-center italic">
                Preview uses sample data: Sarah Mitchell from Sunrise Home Care
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
