import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bell, 
  BellRing, 
  CheckCircle2, 
  TrendingUp,
  Mail,
  Clock,
  Sparkles,
  Volume2,
  VolumeX
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface ConversionEvent {
  id: string;
  email: string;
  segment: string;
  convertedAt: string;
  conversionType: string;
}

const SEGMENT_LABELS: Record<string, string> = {
  opened_not_clicked: "Email Opener",
  clicked_not_converted: "Link Clicker",
  engaged_not_active: "Re-engaged",
  cold_lead: "Reactivated Lead",
  direct: "Direct Signup",
};

const SEGMENT_COLORS: Record<string, string> = {
  opened_not_clicked: "bg-amber-500",
  clicked_not_converted: "bg-violet-500",
  engaged_not_active: "bg-blue-500",
  cold_lead: "bg-gray-500",
  direct: "bg-emerald-500",
};

export default function ConversionNotifications() {
  const [recentConversions, setRecentConversions] = useState<ConversionEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useLocalStorage("conversionNotificationsEnabled", true);
  const [soundEnabled, setSoundEnabled] = useLocalStorage("conversionSoundEnabled", true);

  // Fetch recent conversions
  const fetchRecentConversions = useCallback(async () => {
    try {
      const { data } = await supabase
        .from("lead_behavior_segments")
        .select("id, email, segment, converted_at")
        .not("converted_at", "is", null)
        .order("converted_at", { ascending: false })
        .limit(20);

      if (data) {
        setRecentConversions(data.map(d => ({
          id: d.id,
          email: d.email,
          segment: d.segment,
          convertedAt: d.converted_at || "",
          conversionType: "signup",
        })));
      }
    } catch (error) {
      console.error("Error fetching conversions:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    if (soundEnabled) {
      // Create a simple notification sound using Web Audio API
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = "sine";
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
        oscillator.stop(audioContext.currentTime + 0.3);
      } catch (e) {
        // Audio not supported or blocked
      }
    }
  }, [soundEnabled]);

  // Show toast notification
  const showConversionToast = useCallback((conversion: ConversionEvent) => {
    if (!notificationsEnabled) return;

    playNotificationSound();
    
    toast.success(`🎉 New Conversion!`, {
      description: (
        <div className="flex flex-col gap-1">
          <span className="font-medium">{conversion.email}</span>
          <span className="text-xs text-muted-foreground">
            {SEGMENT_LABELS[conversion.segment] || conversion.segment} → Signed Up
          </span>
        </div>
      ),
      duration: 5000,
    });
  }, [notificationsEnabled, playNotificationSound]);

  // Setup realtime subscription
  useEffect(() => {
    fetchRecentConversions();

    // Subscribe to real-time updates
    const channel = supabase
      .channel("conversion-notifications")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "lead_behavior_segments",
        },
        (payload) => {
          // Check if this update added a converted_at value (new conversion)
          const oldConvertedAt = payload.old?.converted_at;
          const newConvertedAt = payload.new?.converted_at;
          
          if (!oldConvertedAt && newConvertedAt) {
            const newConversion: ConversionEvent = {
              id: payload.new.id,
              email: payload.new.email,
              segment: payload.new.segment,
              convertedAt: newConvertedAt,
              conversionType: "signup",
            };

            showConversionToast(newConversion);
            setRecentConversions(prev => [newConversion, ...prev.slice(0, 19)]);
          }
        }
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRecentConversions, showConversionToast]);

  const maskEmail = (email: string) => {
    const [local, domain] = email.split("@");
    if (!domain) return email;
    return `${local.slice(0, 2)}***@${domain}`;
  };

  return (
    <div className="space-y-6">
      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-primary" />
            Real-time Conversion Alerts
          </CardTitle>
          <CardDescription>
            Get instant notifications when leads convert to customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <Switch
                id="notifications"
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
              <Label htmlFor="notifications" className="flex items-center gap-2 cursor-pointer">
                <Bell className="w-4 h-4" />
                Toast Notifications
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Switch
                id="sound"
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
              />
              <Label htmlFor="sound" className="flex items-center gap-2 cursor-pointer">
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                Sound Alerts
              </Label>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-gray-500"}`} />
              <span className="text-sm text-muted-foreground">
                {isConnected ? "Live" : "Connecting..."}
              </span>
            </div>
          </div>

          {/* Test button */}
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              showConversionToast({
                id: "test",
                email: "test@example.com",
                segment: "clicked_not_converted",
                convertedAt: new Date().toISOString(),
                conversionType: "signup",
              });
            }}
          >
            <Sparkles className="w-3 h-3 mr-2" />
            Test Notification
          </Button>
        </CardContent>
      </Card>

      {/* Recent Conversions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Recent Conversions
          </CardTitle>
          <CardDescription>
            Leads who converted from email campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-40 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : recentConversions.length > 0 ? (
            <ScrollArea className="h-[300px] pr-4">
              <AnimatePresence>
                <div className="space-y-3">
                  {recentConversions.map((conversion, idx) => (
                    <motion.div
                      key={conversion.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${SEGMENT_COLORS[conversion.segment] || "bg-gray-500"}`}>
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3 text-muted-foreground" />
                          <span className="font-medium truncate">{maskEmail(conversion.email)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="secondary" 
                            className="text-xs"
                          >
                            {SEGMENT_LABELS[conversion.segment] || conversion.segment}
                          </Badge>
                          <span className="text-xs text-muted-foreground">→ Signed Up</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(new Date(conversion.convertedAt), "MMM d, h:mm a")}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </ScrollArea>
          ) : (
            <div className="h-40 flex flex-col items-center justify-center text-center">
              <Bell className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No conversions yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Conversions will appear here in real-time
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
