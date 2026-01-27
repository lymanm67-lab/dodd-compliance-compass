import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Video, Plus, Calendar, Users, ExternalLink, Trash2 } from "lucide-react";
import { format } from "date-fns";

interface WebinarCampaign {
  id: string;
  name: string;
  webinar_id: string;
  registration_url: string;
  scheduled_date: string | null;
  description: string | null;
  is_active: boolean;
  registration_points: number;
  attendance_points: number;
  replay_points: number;
  created_at: string;
}

interface RegistrationStats {
  total: number;
  attended: number;
  replay: number;
}

export function WebinarCampaignManager() {
  const [campaigns, setCampaigns] = useState<WebinarCampaign[]>([]);
  const [stats, setStats] = useState<Record<string, RegistrationStats>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    webinar_id: "",
    registration_url: "",
    scheduled_date: "",
    description: "",
    registration_points: 20,
    attendance_points: 40,
    replay_points: 15,
  });

  const fetchCampaigns = async () => {
    const { data, error } = await supabase
      .from("webinar_campaigns")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching campaigns:", error);
      return;
    }

    setCampaigns(data || []);

    // Fetch registration stats for each campaign
    const statsMap: Record<string, RegistrationStats> = {};
    for (const campaign of data || []) {
      const { data: regs } = await supabase
        .from("webinar_registrations")
        .select("attended, watched_replay")
        .eq("webinar_id", campaign.webinar_id);

      statsMap[campaign.webinar_id] = {
        total: regs?.length || 0,
        attended: regs?.filter(r => r.attended).length || 0,
        replay: regs?.filter(r => r.watched_replay).length || 0,
      };
    }
    setStats(statsMap);
    setLoading(false);
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCreate = async () => {
    if (!formData.name || !formData.webinar_id || !formData.registration_url) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase.from("webinar_campaigns").insert({
      name: formData.name,
      webinar_id: formData.webinar_id,
      registration_url: formData.registration_url,
      scheduled_date: formData.scheduled_date || null,
      description: formData.description || null,
      registration_points: formData.registration_points,
      attendance_points: formData.attendance_points,
      replay_points: formData.replay_points,
    });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Webinar Campaign Created",
      description: "Your webinar is now being tracked",
    });

    setFormData({
      name: "",
      webinar_id: "",
      registration_url: "",
      scheduled_date: "",
      description: "",
      registration_points: 20,
      attendance_points: 40,
      replay_points: 15,
    });
    setShowForm(false);
    fetchCampaigns();
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase
      .from("webinar_campaigns")
      .update({ is_active: !isActive })
      .eq("id", id);
    fetchCampaigns();
  };

  const deleteCampaign = async (id: string) => {
    await supabase.from("webinar_campaigns").delete().eq("id", id);
    toast({ title: "Campaign deleted" });
    fetchCampaigns();
  };

  // Extract webinar ID from WebinarJam URL
  const extractWebinarId = (url: string) => {
    const match = url.match(/register\/([a-zA-Z0-9]+)/);
    if (match) {
      setFormData(prev => ({ ...prev, webinar_id: match[1] }));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-purple-500" />
                Webinar Campaign Manager
              </CardTitle>
              <CardDescription>
                Track registrations, attendance, and automate follow-ups
              </CardDescription>
            </div>
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Webinar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showForm && (
            <Card className="mb-6 border-dashed">
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Webinar Name *</Label>
                    <Input
                      placeholder="DODD Compliance Masterclass"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Registration URL *</Label>
                    <Input
                      placeholder="https://event.webinarjam.com/..."
                      value={formData.registration_url}
                      onChange={(e) => {
                        setFormData(prev => ({ ...prev, registration_url: e.target.value }));
                        extractWebinarId(e.target.value);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Webinar ID (auto-extracted)</Label>
                    <Input
                      placeholder="37315clw"
                      value={formData.webinar_id}
                      onChange={(e) => setFormData(prev => ({ ...prev, webinar_id: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Scheduled Date</Label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduled_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="What will attendees learn?"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Registration Points</Label>
                    <Input
                      type="number"
                      value={formData.registration_points}
                      onChange={(e) => setFormData(prev => ({ ...prev, registration_points: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Attendance Points</Label>
                    <Input
                      type="number"
                      value={formData.attendance_points}
                      onChange={(e) => setFormData(prev => ({ ...prev, attendance_points: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Replay Watch Points</Label>
                    <Input
                      type="number"
                      value={formData.replay_points}
                      onChange={(e) => setFormData(prev => ({ ...prev, replay_points: parseInt(e.target.value) }))}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreate}>
                    Create Campaign
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading campaigns...</div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Video className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No webinar campaigns yet</p>
              <p className="text-sm">Add your first webinar to start tracking registrations</p>
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign) => {
                const campaignStats = stats[campaign.webinar_id] || { total: 0, attended: 0, replay: 0 };
                const attendanceRate = campaignStats.total > 0 
                  ? ((campaignStats.attended / campaignStats.total) * 100).toFixed(1)
                  : 0;

                return (
                  <Card key={campaign.id} className={!campaign.is_active ? "opacity-60" : ""}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{campaign.name}</h3>
                            <Badge variant={campaign.is_active ? "default" : "secondary"}>
                              {campaign.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          {campaign.description && (
                            <p className="text-sm text-muted-foreground">{campaign.description}</p>
                          )}
                          {campaign.scheduled_date && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(campaign.scheduled_date), "PPp")}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={campaign.is_active}
                            onCheckedChange={() => toggleActive(campaign.id, campaign.is_active)}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(campaign.registration_url, "_blank")}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCampaign(campaign.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-500">
                            {campaignStats.total}
                          </div>
                          <div className="text-xs text-muted-foreground">Registrations</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-500">
                            {campaignStats.attended}
                          </div>
                          <div className="text-xs text-muted-foreground">Attended</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-500">
                            {campaignStats.replay}
                          </div>
                          <div className="text-xs text-muted-foreground">Watched Replay</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-500">
                            {attendanceRate}%
                          </div>
                          <div className="text-xs text-muted-foreground">Attendance Rate</div>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-4 border-t text-xs text-muted-foreground">
                        <Badge variant="outline">Register: +{campaign.registration_points}pts</Badge>
                        <Badge variant="outline">Attend: +{campaign.attendance_points}pts</Badge>
                        <Badge variant="outline">Replay: +{campaign.replay_points}pts</Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
