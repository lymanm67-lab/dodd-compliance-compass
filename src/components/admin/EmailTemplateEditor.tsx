import { useState, useEffect } from "react";
import DOMPurify from "dompurify";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Save, 
  Eye, 
  Code, 
  Undo2, 
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  Mail
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface EmailTemplate {
  id: string;
  name: string;
  category: "sequence" | "behavioral";
  subjects: { id: string; subject: string }[];
  html: string;
}

const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: "reminder_snapshot",
    name: "Reminder: Take Snapshot",
    category: "sequence",
    subjects: [
      { id: "control", subject: "Your free compliance check is waiting" },
      { id: "urgency", subject: "⏰ Don't let compliance gaps catch you off guard" },
      { id: "benefit", subject: "See your compliance score in 5 minutes (free)" },
    ],
    html: `<div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="color: #1a1a2e;">Hey {{first_name}},</h1>
  <p>You signed up for our free compliance resources, but haven't taken your <strong>5-minute Compliance Snapshot</strong> yet.</p>
  <p>This quick assessment will show you:</p>
  <ul>
    <li>Your current compliance score across 5 key domains</li>
    <li>Specific gaps that could trip you up during surveys</li>
    <li>Actionable fixes you can implement today</li>
  </ul>
  <p style="margin: 30px 0;">
    <a href="{{snapshot_url}}" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
      Take Your Free Snapshot →
    </a>
  </p>
  <p style="color: #666;">It takes just 5 minutes and requires no signup.</p>
  <p>Best,<br>The FocusOS Team</p>
</div>`,
  },
  {
    id: "opened_not_clicked",
    name: "Opened But Didn't Click",
    category: "behavioral",
    subjects: [
      { id: "curiosity", subject: "Did something catch your eye?" },
      { id: "value", subject: "Here's what you're missing..." },
      { id: "direct", subject: "Quick question about compliance" },
    ],
    html: `<div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="color: #1a1a2e;">Hey {{first_name}},</h1>
  <p>I noticed you opened my last email but didn't get a chance to check out the Compliance Snapshot.</p>
  <p>Totally get it — busy days happen!</p>
  <p>Here's what makes the Snapshot worth 5 minutes:</p>
  <ul style="line-height: 1.8;">
    <li><strong>Instant score</strong> across 5 compliance domains</li>
    <li><strong>Zero signup required</strong> — just answer a few questions</li>
    <li><strong>Personalized tips</strong> you can implement today</li>
  </ul>
  <p style="margin: 30px 0;">
    <a href="{{snapshot_url}}" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
      Get Your Score Now →
    </a>
  </p>
  <p style="color: #666;">No strings attached. Just actionable insights.</p>
  <p>Best,<br>The FocusOS Team</p>
</div>`,
  },
  {
    id: "clicked_not_converted",
    name: "Clicked But Didn't Convert",
    category: "behavioral",
    subjects: [
      { id: "social_proof", subject: "87% of agencies like yours found gaps..." },
      { id: "objection", subject: "Worried about what you might find?" },
      { id: "fomo", subject: "Survey season is coming - are you ready?" },
    ],
    html: `<div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="color: #1a1a2e;">Hey {{first_name}},</h1>
  <p>I saw you checked out our Compliance Snapshot but didn't complete it.</p>
  <p>Totally understand — sometimes these assessments feel overwhelming. But here's what I can tell you:</p>
  <blockquote style="border-left: 3px solid #E07A5F; padding-left: 15px; margin: 20px 0; color: #555;">
    "I was nervous about what I'd find. Turns out, we had 3 gaps I didn't know about. Fixed them before our next survey."<br>
    <strong>— Agency Director, Franklin County</strong>
  </blockquote>
  <p>The Snapshot is designed to help, not judge. And it's 100% free.</p>
  <p style="margin: 30px 0;">
    <a href="{{snapshot_url}}" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
      Finish Your Snapshot →
    </a>
  </p>
  <p>Best,<br>The FocusOS Team</p>
</div>`,
  },
  {
    id: "cold_lead",
    name: "Cold Lead Re-engagement",
    category: "behavioral",
    subjects: [
      { id: "breakup", subject: "Should I stop emailing you?" },
      { id: "last_chance", subject: "One last thing before I go..." },
      { id: "value_recap", subject: "Quick compliance tip (then I'll leave you alone)" },
    ],
    html: `<div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="color: #1a1a2e;">Hey {{first_name}},</h1>
  <p>I've sent you a few emails about compliance preparation, but I haven't heard back.</p>
  <p>I get it — maybe it's not the right time, or maybe you've got things covered.</p>
  <p>Either way, I don't want to clutter your inbox. So this is my last email unless you want to stay connected.</p>
  <p><strong>If you want to keep getting compliance tips:</strong></p>
  <p style="margin: 20px 0;">
    <a href="{{stay_subscribed_url}}" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
      Yes, Keep Me Updated
    </a>
  </p>
  <p>If not, no worries at all. Wishing you the best with your agency!</p>
  <p>Best,<br>The FocusOS Team</p>
</div>`,
  },
];

const VARIABLES = [
  { key: "{{first_name}}", description: "Recipient's first name" },
  { key: "{{email}}", description: "Recipient's email address" },
  { key: "{{snapshot_url}}", description: "Link to compliance snapshot" },
  { key: "{{pricing_url}}", description: "Link to pricing page" },
  { key: "{{unsubscribe_url}}", description: "Unsubscribe link" },
  { key: "{{stay_subscribed_url}}", description: "Stay subscribed confirmation link" },
];

export default function EmailTemplateEditor() {
  const [templates, setTemplates] = useLocalStorage<EmailTemplate[]>("emailTemplates", DEFAULT_TEMPLATES);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || "");
  const [editingHtml, setEditingHtml] = useState("");
  const [editingSubjects, setEditingSubjects] = useState<{ id: string; subject: string }[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [viewMode, setViewMode] = useState<"split" | "code" | "preview">("split");
  const [previewVariant, setPreviewVariant] = useState("control");

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  useEffect(() => {
    if (selectedTemplate) {
      setEditingHtml(selectedTemplate.html);
      setEditingSubjects([...selectedTemplate.subjects]);
      setHasChanges(false);
      setPreviewVariant(selectedTemplate.subjects[0]?.id || "control");
    }
  }, [selectedTemplateId]);

  const handleHtmlChange = (value: string) => {
    setEditingHtml(value);
    setHasChanges(true);
  };

  const handleSubjectChange = (id: string, value: string) => {
    setEditingSubjects(prev => prev.map(s => s.id === id ? { ...s, subject: value } : s));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (!selectedTemplate) return;
    
    setTemplates(prev => prev.map(t => 
      t.id === selectedTemplateId 
        ? { ...t, html: editingHtml, subjects: editingSubjects }
        : t
    ));
    setHasChanges(false);
    toast.success("Template saved successfully!", {
      description: `${selectedTemplate.name} has been updated.`
    });
  };

  const handleReset = () => {
    const defaultTemplate = DEFAULT_TEMPLATES.find(t => t.id === selectedTemplateId);
    if (defaultTemplate) {
      setEditingHtml(defaultTemplate.html);
      setEditingSubjects([...defaultTemplate.subjects]);
      setHasChanges(true);
      toast.info("Template reset to default");
    }
  };

  const handleUndo = () => {
    if (selectedTemplate) {
      setEditingHtml(selectedTemplate.html);
      setEditingSubjects([...selectedTemplate.subjects]);
      setHasChanges(false);
      toast.info("Changes discarded");
    }
  };

  const insertVariable = (variable: string) => {
    setEditingHtml(prev => prev + variable);
    setHasChanges(true);
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(editingHtml);
    toast.success("HTML copied to clipboard");
  };

  const getPreviewHtml = () => {
    return editingHtml
      .replace(/\{\{first_name\}\}/g, "John")
      .replace(/\{\{email\}\}/g, "john@example.com")
      .replace(/\{\{snapshot_url\}\}/g, "#")
      .replace(/\{\{pricing_url\}\}/g, "#")
      .replace(/\{\{unsubscribe_url\}\}/g, "#")
      .replace(/\{\{stay_subscribed_url\}\}/g, "#");
  };

  const currentSubject = editingSubjects.find(s => s.id === previewVariant)?.subject || "";

  return (
    <div className="space-y-6">
      {/* Template Selector & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Select template" />
            </SelectTrigger>
            <SelectContent>
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Sequence Emails</div>
              {templates.filter(t => t.category === "sequence").map(t => (
                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
              ))}
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-1">Behavioral Emails</div>
              {templates.filter(t => t.category === "behavioral").map(t => (
                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedTemplate && (
            <Badge variant={selectedTemplate.category === "sequence" ? "default" : "secondary"}>
              {selectedTemplate.category}
            </Badge>
          )}
          {hasChanges && (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30">
              <AlertCircle className="w-3 h-3 mr-1" />
              Unsaved
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex border rounded-md overflow-hidden">
            <Button 
              variant={viewMode === "split" ? "secondary" : "ghost"} 
              size="sm"
              onClick={() => setViewMode("split")}
              className="rounded-none"
            >
              Split
            </Button>
            <Button 
              variant={viewMode === "code" ? "secondary" : "ghost"} 
              size="sm"
              onClick={() => setViewMode("code")}
              className="rounded-none border-x"
            >
              <Code className="w-3 h-3 mr-1" />
              Code
            </Button>
            <Button 
              variant={viewMode === "preview" ? "secondary" : "ghost"} 
              size="sm"
              onClick={() => setViewMode("preview")}
              className="rounded-none"
            >
              <Eye className="w-3 h-3 mr-1" />
              Preview
            </Button>
          </div>
          
          <Button variant="outline" size="sm" onClick={handleUndo} disabled={!hasChanges}>
            <Undo2 className="w-3 h-3 mr-1" />
            Undo
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset
          </Button>
          <Button size="sm" onClick={handleSave} disabled={!hasChanges}>
            <Save className="w-3 h-3 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {/* Subject Line Editor */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Subject Lines (A/B Variants)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4">
            {editingSubjects.map(variant => (
              <div key={variant.id} className="space-y-1">
                <Label className="text-xs capitalize">{variant.id}</Label>
                <Input
                  value={variant.subject}
                  onChange={(e) => handleSubjectChange(variant.id, e.target.value)}
                  placeholder="Enter subject line..."
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Editor & Preview */}
      <div className={`grid gap-6 ${viewMode === "split" ? "lg:grid-cols-2" : ""}`}>
        {/* Code Editor */}
        <AnimatePresence mode="wait">
          {(viewMode === "split" || viewMode === "code") && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      HTML Editor
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={copyHtml}>
                      <Copy className="w-3 h-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <CardDescription>Edit the email HTML directly</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Variable buttons */}
                  <div className="flex flex-wrap gap-1">
                    <span className="text-xs text-muted-foreground mr-2 py-1">Insert:</span>
                    {VARIABLES.map(v => (
                      <Button
                        key={v.key}
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={() => insertVariable(v.key)}
                        title={v.description}
                      >
                        <Sparkles className="w-2 h-2 mr-1" />
                        {v.key.replace(/\{\{|\}\}/g, "")}
                      </Button>
                    ))}
                  </div>
                  
                  <Textarea
                    value={editingHtml}
                    onChange={(e) => handleHtmlChange(e.target.value)}
                    className="font-mono text-xs min-h-[400px] bg-muted/30"
                    placeholder="Enter HTML..."
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Preview */}
        <AnimatePresence mode="wait">
          {(viewMode === "split" || viewMode === "preview") && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Live Preview
                    </CardTitle>
                    <Select value={previewVariant} onValueChange={setPreviewVariant}>
                      <SelectTrigger className="w-[120px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {editingSubjects.map(s => (
                          <SelectItem key={s.id} value={s.id} className="capitalize">
                            {s.id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <CardDescription>Preview with sample data</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Email client mockup */}
                  <div className="border rounded-lg overflow-hidden bg-white">
                    {/* Email header */}
                    <div className="bg-gray-100 p-3 border-b text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <span className="font-medium text-gray-800">From:</span>
                        FocusOS &lt;notifications@focuseddrivencompliance.com&gt;
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <span className="font-medium text-gray-800">To:</span>
                        john@example.com
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 mt-1">
                        <span className="font-medium text-gray-800">Subject:</span>
                        <span className="text-gray-900">{currentSubject.replace(/\[First Name\]/g, "John")}</span>
                      </div>
                    </div>
                    
                    {/* Email body */}
                    <ScrollArea className="h-[350px]">
                      <div 
                        className="p-4 text-gray-900"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(getPreviewHtml(), { ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'div', 'span', 'img', 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'hr', 'b', 'i', 'blockquote', 'pre', 'code'], ALLOWED_ATTR: ['href', 'style', 'src', 'alt', 'class', 'id', 'target', 'rel', 'width', 'height', 'colspan', 'rowspan'] }) }}
                      />
                      {/* Footer */}
                      <div className="border-t p-4 text-center text-xs text-gray-400">
                        © 2026 Focused Driven Compliance Advisors, LLC<br />
                        <span className="text-blue-500 underline cursor-pointer">Manage email preferences</span> | 
                        <span className="text-blue-500 underline cursor-pointer ml-1">Unsubscribe</span>
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Success indicator */}
      {!hasChanges && selectedTemplate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-2 text-sm text-emerald-400"
        >
          <CheckCircle2 className="w-4 h-4" />
          All changes saved
        </motion.div>
      )}
    </div>
  );
}
