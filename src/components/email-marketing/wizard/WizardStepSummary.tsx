import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { WizardData } from "../CampaignWizard";
import { replaceMergeTags } from "@/lib/emailTemplates";
import { useEmailCampaigns } from "@/hooks/useEmailCampaigns";
import { Send, Clock, CheckCircle, Users, FileText, Palette, FlaskConical, Loader2 } from "lucide-react";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
  onSend: () => void;
  saving: boolean;
}

export function WizardStepSummary({ data, onChange, onSend, saving }: Props) {
  const { sendTestEmail } = useEmailCampaigns();
  const [testEmail, setTestEmail] = useState("");
  const [testing, setTesting] = useState(false);

  const previewSubject = replaceMergeTags(data.subject, {
    name: "John Smith",
    company_name: "FocusOS™",
    webinar_name: "Compliance 101",
    title: "Sample",
    topic: "Review",
    month: "February",
  });

  const handleTest = async () => {
    if (!testEmail.trim()) return;
    setTesting(true);
    await sendTestEmail({
      testEmail: testEmail.trim(),
      subject: `[TEST] ${data.subject}`,
      body_html: data.bodyHtml,
      fromName: data.fromName,
      cc: data.cc,
      bcc: data.bcc,
    });
    setTesting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Review & Send
        </h2>
        <p className="text-sm text-foreground mt-1">
          Review your campaign details before sending.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" /> Campaign Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{data.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">From</span>
              <span className="font-medium">{data.fromName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subject</span>
              <span className="font-medium truncate max-w-[200px]">{previewSubject}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Template</span>
              <Badge variant="outline" className="text-[10px]">{data.templateId}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4" /> Audience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Recipients</span>
              <span className="font-medium text-primary">{data.recipients.length} contacts</span>
            </div>
            <div className="max-h-[120px] overflow-y-auto space-y-1">
              {data.recipients.slice(0, 10).map((r, i) => (
                <div key={i} className="text-xs text-muted-foreground truncate">
                  {r.name || r.email}
                </div>
              ))}
              {data.recipients.length > 10 && (
                <div className="text-xs text-primary">+{data.recipients.length - 10} more</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Schedule */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4" /> Scheduling
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Switch
              checked={data.isScheduled}
              onCheckedChange={v => onChange({ isScheduled: v })}
            />
            <Label>Schedule for later</Label>
          </div>
          {data.isScheduled && (
            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-xs">Date</Label>
                <Input
                  type="date"
                  value={data.scheduleDate}
                  onChange={e => onChange({ scheduleDate: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs">Time</Label>
                <Input
                  type="time"
                  value={data.scheduleTime}
                  onChange={e => onChange({ scheduleTime: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Send */}
      <Card className="border-amber-300/40 bg-amber-50/30 dark:bg-amber-950/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-amber-600" /> Send a Test First
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Send a test copy of this email to yourself before the real send. Subject will be prefixed with [TEST].
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleTest} disabled={testing || !testEmail.trim() || !data.bodyHtml} variant="outline">
              {testing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FlaskConical className="h-4 w-4 mr-2" />}
              Send Test
            </Button>
          </div>
          {(data.cc || data.bcc) && (
            <p className="text-[11px] text-muted-foreground">
              {data.cc && <>CC: <span className="font-mono">{data.cc}</span> </>}
              {data.bcc && <> · BCC: <span className="font-mono">{data.bcc}</span></>}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Send Button */}
      <div className="flex justify-center pt-4">
        <Button
          size="lg"
          className="px-8"
          onClick={onSend}
          disabled={saving || data.recipients.length === 0}
        >
          {saving ? (
            "Sending..."
          ) : data.isScheduled ? (
            <>
              <Clock className="h-4 w-4 mr-2" /> Schedule Campaign
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" /> Send to {data.recipients.length} Contacts
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
