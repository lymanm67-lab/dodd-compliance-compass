import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { 
  Mail, 
  MousePointer, 
  Eye, 
  UserPlus, 
  Play, 
  Search, 
  RefreshCw,
  Clock,
  Globe
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface ActivityEvent {
  id: string;
  email: string;
  activity_type: string;
  activity_details: Record<string, unknown>;
  campaign: string | null;
  page_url: string | null;
  occurred_at: string;
}

interface LeadSummary {
  email: string;
  total_events: number;
  first_activity: string;
  last_activity: string;
  opens: number;
  clicks: number;
  visits: number;
}

const ACTIVITY_CONFIG: Record<string, { icon: typeof Mail; color: string; label: string }> = {
  email_open: { icon: Eye, color: "text-emerald-400", label: "Email Opened" },
  email_click: { icon: MousePointer, color: "text-purple-400", label: "Link Clicked" },
  page_visit: { icon: Globe, color: "text-blue-400", label: "Page Visited" },
  signup: { icon: UserPlus, color: "text-green-500", label: "Signed Up" },
  snapshot_start: { icon: Play, color: "text-orange-400", label: "Started Snapshot" },
};

export function LeadActivityTimeline() {
  const [searchEmail, setSearchEmail] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [leadSummaries, setLeadSummaries] = useState<LeadSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeadSummaries = async () => {
    setLoading(true);
    
    // Aggregate from multiple tables to build activity summaries
    const { data: opens } = await supabase
      .from("email_opens")
      .select("email, opened_at")
      .order("opened_at", { ascending: false });

    const { data: clicks } = await supabase
      .from("email_link_clicks")
      .select("email, clicked_at")
      .order("clicked_at", { ascending: false });

    const { data: segments } = await supabase
      .from("lead_behavior_segments")
      .select("email, page_visits, first_open_at, last_activity_at");

    // Build summary map
    const summaryMap = new Map<string, LeadSummary>();

    opens?.forEach(o => {
      const existing = summaryMap.get(o.email) || {
        email: o.email,
        total_events: 0,
        first_activity: o.opened_at,
        last_activity: o.opened_at,
        opens: 0,
        clicks: 0,
        visits: 0,
      };
      existing.opens++;
      existing.total_events++;
      if (new Date(o.opened_at) < new Date(existing.first_activity)) {
        existing.first_activity = o.opened_at;
      }
      if (new Date(o.opened_at) > new Date(existing.last_activity)) {
        existing.last_activity = o.opened_at;
      }
      summaryMap.set(o.email, existing);
    });

    clicks?.forEach(c => {
      const existing = summaryMap.get(c.email) || {
        email: c.email,
        total_events: 0,
        first_activity: c.clicked_at,
        last_activity: c.clicked_at,
        opens: 0,
        clicks: 0,
        visits: 0,
      };
      existing.clicks++;
      existing.total_events++;
      if (new Date(c.clicked_at) < new Date(existing.first_activity)) {
        existing.first_activity = c.clicked_at;
      }
      if (new Date(c.clicked_at) > new Date(existing.last_activity)) {
        existing.last_activity = c.clicked_at;
      }
      summaryMap.set(c.email, existing);
    });

    segments?.forEach(s => {
      const existing = summaryMap.get(s.email);
      if (existing) {
        existing.visits = s.page_visits || 0;
        existing.total_events += s.page_visits || 0;
      }
    });

    const summaries = Array.from(summaryMap.values())
      .sort((a, b) => new Date(b.last_activity).getTime() - new Date(a.last_activity).getTime())
      .slice(0, 50);

    setLeadSummaries(summaries);
    setLoading(false);
  };

  const fetchLeadTimeline = async (email: string) => {
    setSelectedEmail(email);
    
    // Fetch all activities for this email
    const [opensRes, clicksRes] = await Promise.all([
      supabase
        .from("email_opens")
        .select("*")
        .eq("email", email)
        .order("opened_at", { ascending: false }),
      supabase
        .from("email_link_clicks")
        .select("*")
        .eq("email", email)
        .order("clicked_at", { ascending: false }),
    ]);

    const events: ActivityEvent[] = [];

    opensRes.data?.forEach(o => {
      events.push({
        id: o.id,
        email: o.email,
        activity_type: "email_open",
        activity_details: { 
          campaign: o.campaign,
          template: o.template,
          subject_variant: o.subject_variant 
        },
        campaign: o.campaign,
        page_url: null,
        occurred_at: o.opened_at,
      });
    });

    clicksRes.data?.forEach(c => {
      events.push({
        id: c.id,
        email: c.email,
        activity_type: "email_click",
        activity_details: { 
          link_id: c.link_id,
          link_url: c.link_url 
        },
        campaign: c.campaign,
        page_url: c.link_url,
        occurred_at: c.clicked_at,
      });
    });

    // Sort by time descending
    events.sort((a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime());
    setActivities(events);
  };

  useEffect(() => {
    fetchLeadSummaries();
  }, []);

  const filteredSummaries = searchEmail
    ? leadSummaries.filter(s => s.email.toLowerCase().includes(searchEmail.toLowerCase()))
    : leadSummaries;

  return (
    <div className="space-y-6">
      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Lead Activity Timeline
          </CardTitle>
          <CardDescription>
            Track every engagement touchpoint for each lead
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={fetchLeadSummaries}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Leads</CardTitle>
            <CardDescription>Click to view timeline</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading leads...</div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-2">
                  {filteredSummaries.map((lead) => (
                    <div
                      key={lead.email}
                      onClick={() => fetchLeadTimeline(lead.email)}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedEmail === lead.email 
                          ? "bg-primary/10 border-primary" 
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm truncate max-w-[200px]">
                          {lead.email}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {lead.total_events} events
                        </Badge>
                      </div>
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3 text-emerald-400" />
                          {lead.opens}
                        </span>
                        <span className="flex items-center gap-1">
                          <MousePointer className="h-3 w-3 text-purple-400" />
                          {lead.clicks}
                        </span>
                        <span className="flex items-center gap-1">
                          <Globe className="h-3 w-3 text-blue-400" />
                          {lead.visits}
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        Last active: {formatDistanceToNow(new Date(lead.last_activity), { addSuffix: true })}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedEmail ? `Timeline: ${selectedEmail}` : "Select a Lead"}
            </CardTitle>
            <CardDescription>
              {selectedEmail ? `${activities.length} events recorded` : "Click on a lead to view their activity"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedEmail ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Select a lead from the list to view their timeline</p>
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No activities found</div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                  
                  <div className="space-y-4">
                    {activities.map((activity, idx) => {
                      const config = ACTIVITY_CONFIG[activity.activity_type] || {
                        icon: Clock,
                        color: "text-muted-foreground",
                        label: activity.activity_type,
                      };
                      const IconComponent = config.icon;

                      return (
                        <div key={activity.id} className="relative pl-10">
                          {/* Timeline dot */}
                          <div className={`absolute left-2 top-1 w-5 h-5 rounded-full bg-background border-2 flex items-center justify-center ${config.color.replace('text-', 'border-')}`}>
                            <IconComponent className={`h-2.5 w-2.5 ${config.color}`} />
                          </div>
                          
                          <div className="bg-muted/30 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className={`font-medium text-sm ${config.color}`}>
                                {config.label}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {format(new Date(activity.occurred_at), "MMM d, h:mm a")}
                              </span>
                            </div>
                            
                            {activity.campaign && (
                              <div className="text-xs text-muted-foreground">
                                Campaign: {activity.campaign.replace(/_/g, " ")}
                              </div>
                            )}
                            
                            {activity.page_url && (
                              <div className="text-xs text-blue-400 truncate mt-1">
                                {activity.page_url}
                              </div>
                            )}
                            
                            {activity.activity_details && Object.keys(activity.activity_details).length > 0 && (
                              <div className="mt-2 text-[10px] text-muted-foreground">
                                {activity.activity_details.subject_variant && (
                                  <Badge variant="outline" className="text-[10px] mr-1">
                                    Variant: {String(activity.activity_details.subject_variant)}
                                  </Badge>
                                )}
                                {activity.activity_details.link_id && (
                                  <Badge variant="outline" className="text-[10px]">
                                    Link: {String(activity.activity_details.link_id)}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
