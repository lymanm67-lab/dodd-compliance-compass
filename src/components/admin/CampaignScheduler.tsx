import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Clock, Send, Plus, Trash2, Eye, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface ScheduledCampaign {
  id: string;
  name: string;
  subject: string;
  subject_variant: string | null;
  template_html: string;
  segment_filter: string[];
  scheduled_for: string;
  status: string;
  sent_count: number;
  created_at: string;
}

const SEGMENT_OPTIONS = [
  { value: "all", label: "All Leads" },
  { value: "hot", label: "Hot Leads (80+ pts)" },
  { value: "warm", label: "Warm Leads (50-79 pts)" },
  { value: "engaged", label: "Engaged (25-49 pts)" },
  { value: "cold", label: "Cold Leads" },
  { value: "opened_not_clicked", label: "Opened but No Click" },
  { value: "clicked_not_converted", label: "Clicked but No Signup" },
];

const DEFAULT_TEMPLATE = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; text-align: center; }
    .header h1 { color: white; margin: 0; }
    .content { padding: 30px; background: #fff; }
    .cta { display: inline-block; padding: 12px 30px; background: #1e40af; color: white; text-decoration: none; border-radius: 6px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{campaign_name}}</h1>
    </div>
    <div class="content">
      <p>Hi {{first_name}},</p>
      <p>Your email content goes here...</p>
      <a href="{{cta_url}}" class="cta">Take Action</a>
    </div>
  </div>
</body>
</html>`;

export function CampaignScheduler() {
  const [campaigns, setCampaigns] = useState<ScheduledCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const { toast } = useToast();

  const [newCampaign, setNewCampaign] = useState({
    name: "",
    subject: "",
    subject_variant: "",
    template_html: DEFAULT_TEMPLATE,
    segment_filter: ["all"],
    scheduled_date: "",
    scheduled_time: "09:00",
  });

  const fetchCampaigns = async () => {
    const { data, error } = await supabase
      .from("scheduled_campaigns")
      .select("*")
      .order("scheduled_for", { ascending: true });

    if (!error && data) {
      setCampaigns(data as ScheduledCampaign[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const createCampaign = async () => {
    if (!newCampaign.name || !newCampaign.subject || !newCampaign.scheduled_date) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const scheduledFor = new Date(
      `${newCampaign.scheduled_date}T${newCampaign.scheduled_time}:00`
    ).toISOString();

    const { error } = await supabase.from("scheduled_campaigns").insert({
      name: newCampaign.name,
      subject: newCampaign.subject,
      subject_variant: newCampaign.subject_variant || null,
      template_html: newCampaign.template_html,
      segment_filter: newCampaign.segment_filter,
      scheduled_for: scheduledFor,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to schedule campaign",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Campaign Scheduled! 📅",
      description: `"${newCampaign.name}" scheduled for ${format(new Date(scheduledFor), "PPP 'at' p")}`,
    });

    setShowCreateDialog(false);
    setNewCampaign({
      name: "",
      subject: "",
      subject_variant: "",
      template_html: DEFAULT_TEMPLATE,
      segment_filter: ["all"],
      scheduled_date: "",
      scheduled_time: "09:00",
    });
    await fetchCampaigns();
  };

  const deleteCampaign = async (id: string) => {
    const { error } = await supabase
      .from("scheduled_campaigns")
      .delete()
      .eq("id", id);

    if (!error) {
      toast({ title: "Campaign Deleted" });
      await fetchCampaigns();
    }
  };

  const getStatusBadge = (status: string, scheduledFor: string) => {
    const isUpcoming = new Date(scheduledFor) > new Date();
    
    if (status === "sent") {
      return <Badge className="bg-green-500">Sent</Badge>;
    }
    if (status === "sending") {
      return <Badge className="bg-yellow-500">Sending...</Badge>;
    }
    if (isUpcoming) {
      return <Badge variant="secondary">Scheduled</Badge>;
    }
    return <Badge variant="outline">Pending</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Campaign Scheduler</h3>
          <p className="text-sm text-muted-foreground">
            Schedule and manage automated email campaigns
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Schedule New Campaign</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Campaign Name *</Label>
                  <Input
                    id="name"
                    value={newCampaign.name}
                    onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                    placeholder="January Welcome Series"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="segment">Target Segment</Label>
                  <Select
                    value={newCampaign.segment_filter[0]}
                    onValueChange={(v) => setNewCampaign({ ...newCampaign, segment_filter: [v] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SEGMENT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject Line *</Label>
                <Input
                  id="subject"
                  value={newCampaign.subject}
                  onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
                  placeholder="Your DODD compliance made simple"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject_b">Subject Line B (A/B Test - Optional)</Label>
                <Input
                  id="subject_b"
                  value={newCampaign.subject_variant}
                  onChange={(e) => setNewCampaign({ ...newCampaign, subject_variant: e.target.value })}
                  placeholder="Don't risk your next survey..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Send Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newCampaign.scheduled_date}
                    onChange={(e) => setNewCampaign({ ...newCampaign, scheduled_date: e.target.value })}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Send Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newCampaign.scheduled_time}
                    onChange={(e) => setNewCampaign({ ...newCampaign, scheduled_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Email Template (HTML)</Label>
                <Textarea
                  value={newCampaign.template_html}
                  onChange={(e) => setNewCampaign({ ...newCampaign, template_html: e.target.value })}
                  className="font-mono text-sm h-48"
                />
                <p className="text-xs text-muted-foreground">
                  Variables: {"{{first_name}}"}, {"{{campaign_name}}"}, {"{{cta_url}}"}, {"{{unsubscribe_url}}"}
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={createCampaign} className="flex-1">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Campaign
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPreviewHtml(newCampaign.template_html)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming Campaigns */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Scheduled Campaigns
          </CardTitle>
          <CardDescription>
            {campaigns.filter(c => c.status === "scheduled").length} campaigns scheduled
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No campaigns scheduled. Create your first campaign!
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{campaign.name}</span>
                        {getStatusBadge(campaign.status, campaign.scheduled_for)}
                        {campaign.subject_variant && (
                          <Badge variant="outline">A/B</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {campaign.subject}
                      </div>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(campaign.scheduled_for), "PPP")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(campaign.scheduled_for), "p")}
                        </span>
                        <span>
                          Target: {campaign.segment_filter.join(", ")}
                        </span>
                        {campaign.sent_count > 0 && (
                          <span className="flex items-center gap-1">
                            <Send className="h-3 w-3" />
                            {campaign.sent_count} sent
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setPreviewHtml(campaign.template_html)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {campaign.status === "scheduled" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteCampaign(campaign.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={!!previewHtml} onOpenChange={() => setPreviewHtml(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
          </DialogHeader>
          <div className="border rounded-lg overflow-hidden bg-white">
            <iframe
              srcDoc={previewHtml || ""}
              className="w-full h-[500px]"
              title="Email Preview"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
