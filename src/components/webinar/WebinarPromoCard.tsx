import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Video, Calendar, Users, ArrowRight, CheckCircle } from "lucide-react";
import { format } from "date-fns";

interface WebinarCampaign {
  id: string;
  name: string;
  webinar_id: string;
  registration_url: string;
  scheduled_date: string | null;
  description: string | null;
}

interface WebinarPromoCardProps {
  variant?: "compact" | "full";
  source?: string;
  className?: string;
}

export function WebinarPromoCard({ variant = "full", source = "landing", className = "" }: WebinarPromoCardProps) {
  const [campaign, setCampaign] = useState<WebinarCampaign | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchActiveCampaign = async () => {
      const { data } = await supabase
        .from("webinar_campaigns")
        .select("*")
        .eq("is_active", true)
        .order("scheduled_date", { ascending: true })
        .limit(1)
        .single();

      if (data) {
        setCampaign(data);
      }
    };

    fetchActiveCampaign();
  }, []);

  const handleRegister = async () => {
    if (!email || !campaign) {
      toast({
        title: "Email required",
        description: "Please enter your email to register",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    // Get UTM params from URL
    const urlParams = new URLSearchParams(window.location.search);
    const utm_source = urlParams.get("utm_source");
    const utm_medium = urlParams.get("utm_medium");
    const utm_campaign = urlParams.get("utm_campaign");

    // Track registration in our system
    const { error } = await supabase.from("webinar_registrations").insert({
      email,
      name: name || null,
      webinar_id: campaign.webinar_id,
      webinar_name: campaign.name,
      webinar_url: campaign.registration_url,
      source,
      utm_source,
      utm_medium,
      utm_campaign,
    });

    if (error && !error.message.includes("duplicate")) {
      console.error("Registration tracking error:", error);
    }

    // Also update lead_behavior_segments
    await supabase.from("lead_behavior_segments").upsert({
      email,
      segment: "webinar_registrant",
      webinar_registrations: 1,
      last_webinar_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    }, {
      onConflict: "email",
    });

    setLoading(false);
    setRegistered(true);
    
    toast({
      title: "You're registered!",
      description: "Redirecting you to complete your registration...",
    });

    // Redirect to WebinarJam after a brief delay
    setTimeout(() => {
      window.open(campaign.registration_url, "_blank");
    }, 1500);
  };

  if (!campaign) {
    return null;
  }

  if (registered) {
    return (
      <Card className={`border-green-500/30 bg-green-500/5 ${className}`}>
        <CardContent className="pt-6 text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">You're Registered!</h3>
          <p className="text-sm text-muted-foreground">
            Check your email for webinar details and add it to your calendar.
          </p>
          <Button 
            className="mt-4"
            onClick={() => window.open(campaign.registration_url, "_blank")}
          >
            Complete Registration
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <Card className={`border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-blue-500/5 ${className}`}>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
              <Video className="h-5 w-5 text-purple-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{campaign.name}</span>
                <Badge variant="outline" className="text-[10px] text-purple-500">
                  Free
                </Badge>
              </div>
              {campaign.scheduled_date && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(campaign.scheduled_date), "MMM d @ h:mm a")}
                </div>
              )}
            </div>
            <Button 
              size="sm" 
              className="bg-purple-600 hover:bg-purple-700"
              onClick={() => window.open(campaign.registration_url, "_blank")}
            >
              Register
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-purple-500/30 bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-purple-500/5 overflow-hidden ${className}`}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl" />
      <CardContent className="pt-6 relative">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <Video className="h-5 w-5 text-purple-500" />
          </div>
          <Badge className="bg-purple-600 text-white">Free Live Training</Badge>
        </div>

        <h3 className="font-bold text-xl mb-2">{campaign.name}</h3>
        
        {campaign.description && (
          <p className="text-sm text-muted-foreground mb-4">{campaign.description}</p>
        )}

        {campaign.scheduled_date && (
          <div className="flex items-center gap-4 mb-4 text-sm">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-purple-500" />
              {format(new Date(campaign.scheduled_date), "EEEE, MMMM d")}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4 text-purple-500" />
              Limited Seats
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Input
            placeholder="Your name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button 
            className="w-full bg-purple-600 hover:bg-purple-700"
            size="lg"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading ? "Registering..." : "Reserve My Seat"}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>

        <p className="text-[10px] text-muted-foreground text-center mt-3">
          Can't make it live? Register anyway to get the replay!
        </p>
      </CardContent>
    </Card>
  );
}
