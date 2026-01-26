import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  MousePointer, 
  UserX, 
  Users,
  RefreshCw,
  Send,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

interface SegmentData {
  opened_not_clicked: number;
  clicked_not_converted: number;
  engaged_not_active: number;
  cold_lead: number;
}

interface SegmentDetails {
  opened_not_clicked: { email: string; name: string }[];
  clicked_not_converted: { email: string; name: string }[];
  engaged_not_active: { email: string; name: string }[];
  cold_lead: { email: string; name: string }[];
}

const SEGMENT_INFO = {
  opened_not_clicked: {
    label: "Opened But Didn't Click",
    description: "Engaged enough to open, needs stronger CTA",
    icon: Eye,
    color: "from-blue-500/20 to-indigo-500/20",
    iconColor: "text-blue-400",
    chartColor: "#3b82f6",
  },
  clicked_not_converted: {
    label: "Clicked But Didn't Convert",
    description: "High intent - address objections",
    icon: MousePointer,
    color: "from-violet-500/20 to-purple-500/20",
    iconColor: "text-violet-400",
    chartColor: "#8b5cf6",
  },
  engaged_not_active: {
    label: "Signed Up But Inactive",
    description: "Need reactivation campaign",
    icon: Users,
    color: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
    chartColor: "#f59e0b",
  },
  cold_lead: {
    label: "Cold Leads",
    description: "No engagement - try break-up email",
    icon: UserX,
    color: "from-slate-500/20 to-gray-500/20",
    iconColor: "text-slate-400",
    chartColor: "#64748b",
  },
};

export default function BehavioralSegmentsDashboard() {
  const [segments, setSegments] = useState<SegmentData>({
    opened_not_clicked: 0,
    clicked_not_converted: 0,
    engaged_not_active: 0,
    cold_lead: 0,
  });
  const [details, setDetails] = useState<SegmentDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [lastProcessed, setLastProcessed] = useState<{
    sent: number;
    errors: number;
  } | null>(null);

  const fetchSegments = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("behavioral-segmentation", {
        body: {},
      });

      // Add analyze parameter via URL
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/behavioral-segmentation?analyze=true`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setSegments(result.segments);
        setDetails(result.details);
      }
    } catch (error) {
      console.error("Error fetching segments:", error);
      toast.error("Failed to fetch segment data");
    } finally {
      setIsLoading(false);
    }
  };

  const runSegmentation = async () => {
    setIsSending(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/behavioral-segmentation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setLastProcessed({
          sent: result.results?.sent || 0,
          errors: result.results?.errors || 0,
        });
        toast.success(`Sent ${result.results?.sent || 0} behavioral emails`);
        await fetchSegments();
      } else {
        throw new Error("Failed to run segmentation");
      }
    } catch (error) {
      console.error("Error running segmentation:", error);
      toast.error("Failed to send behavioral emails");
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    fetchSegments();
  }, []);

  const totalLeads = Object.values(segments).reduce((a, b) => a + b, 0);

  const chartData = Object.entries(segments).map(([key, value]) => ({
    name: SEGMENT_INFO[key as keyof typeof SEGMENT_INFO].label.split(" ")[0],
    fullName: SEGMENT_INFO[key as keyof typeof SEGMENT_INFO].label,
    value,
    color: SEGMENT_INFO[key as keyof typeof SEGMENT_INFO].chartColor,
  }));

  const pieData = chartData.filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Behavioral Segments</h3>
          <p className="text-sm text-muted-foreground">
            Leads segmented by engagement behavior for targeted follow-ups
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={fetchSegments} 
            variant="outline" 
            size="sm"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={runSegmentation}
            size="sm"
            disabled={isSending || totalLeads === 0}
            className="bg-gradient-to-r from-primary to-primary/80"
          >
            <Send className={`w-4 h-4 mr-2 ${isSending ? 'animate-pulse' : ''}`} />
            {isSending ? "Sending..." : "Send Targeted Emails"}
          </Button>
        </div>
      </div>

      {/* Last processed info */}
      {lastProcessed && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3"
        >
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <span className="text-sm">
            Last run: Sent <strong>{lastProcessed.sent}</strong> emails
            {lastProcessed.errors > 0 && (
              <span className="text-rose-400 ml-2">
                ({lastProcessed.errors} errors)
              </span>
            )}
          </span>
        </motion.div>
      )}

      {/* Segment Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(SEGMENT_INFO).map(([key, info], idx) => {
          const Icon = info.icon;
          const count = segments[key as keyof SegmentData];
          
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`bg-gradient-to-br ${info.color} border-border/50`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`w-4 h-4 ${info.iconColor}`} />
                    <span className="text-xs text-muted-foreground">{info.label}</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">{count}</p>
                  <p className="text-xs text-muted-foreground mt-1">{info.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Segment Distribution</CardTitle>
            <CardDescription>Breakdown of leads by behavior</CardDescription>
          </CardHeader>
          <CardContent>
            {totalLeads > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis type="number" stroke="#888" fontSize={12} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="#888" 
                      fontSize={11}
                      width={80}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #333',
                        borderRadius: '8px'
                      }}
                      formatter={(value, name, props) => [value, props.payload.fullName]}
                    />
                    <Bar 
                      dataKey="value" 
                      radius={[0, 4, 4, 0]}
                      fill="#E07A5F"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No segment data available</p>
                  <p className="text-sm">Wait for email engagement to build segments</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Segment Breakdown</CardTitle>
            <CardDescription>Proportional view of lead segments</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="fullName"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ fullName, value }) => `${fullName.split(" ")[0]}: ${value}`}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data to display
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Segment Details */}
      {details && totalLeads > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Segment Details</CardTitle>
            <CardDescription>Preview of leads in each segment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(details).map(([key, leads]) => {
                const info = SEGMENT_INFO[key as keyof typeof SEGMENT_INFO];
                const displayLeads = leads.slice(0, 5);
                
                return (
                  <div key={key} className="space-y-2">
                    <h4 className="text-sm font-medium flex items-center gap-2">
                      <info.icon className={`w-4 h-4 ${info.iconColor}`} />
                      {info.label.split(" ")[0]}
                      <Badge variant="outline" className="ml-auto">{leads.length}</Badge>
                    </h4>
                    <div className="space-y-1">
                      {displayLeads.map((lead, idx) => (
                        <div 
                          key={idx}
                          className="text-xs p-2 rounded bg-muted/50 truncate"
                          title={`${lead.name} (${lead.email})`}
                        >
                          {lead.name || lead.email.split("@")[0]}
                        </div>
                      ))}
                      {leads.length > 5 && (
                        <div className="text-xs text-muted-foreground text-center">
                          +{leads.length - 5} more
                        </div>
                      )}
                      {leads.length === 0 && (
                        <div className="text-xs text-muted-foreground text-center py-4">
                          No leads in this segment
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
