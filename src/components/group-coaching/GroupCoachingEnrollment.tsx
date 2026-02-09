import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Users, Mail, ArrowRight, CheckCircle2, Loader2,
  Zap, Calendar, Clock, Video, GraduationCap, Rocket
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

const PROVIDER_TYPES = [
  { value: "group-home", label: "Group Home (Residential)" },
  { value: "shared-living", label: "Shared Living" },
  { value: "independent", label: "Independent Provider" },
  { value: "agency", label: "Agency Provider (Non-Medical)" },
  { value: "icf", label: "ICF/IID" },
  { value: "home-health", label: "Home Health" },
  { value: "nemt", label: "Medical Transportation (NEMT)" },
  { value: "adult-day", label: "Adult Day Services" },
  { value: "money-manager", label: "Money Manager/Rep Payee" },
  { value: "youth-housing", label: "Youth Housing" },
  { value: "exploring", label: "Still Exploring Options" },
];

const FAST_START_BENEFITS = [
  "3-day intensive Lunch & Learn (11 AM – 12:30 PM)",
  "Led by Dr. Lyman Montgomery",
  "Fast-track your compliance setup",
  "Live Q&A and hands-on walkthroughs",
  "Accountability cohort from Day 1",
  "Early access to new FocusOS features",
];

const PROGRAM_BENEFITS = [
  { icon: Zap, text: "3-Day FAST Start Lunch & Learn", color: "text-amber-500" },
  { icon: GraduationCap, text: "Led by Dr. Lyman Montgomery", color: "text-primary" },
  { icon: Clock, text: "11:00 AM – 12:30 PM daily", color: "text-emerald-500" },
  { icon: Video, text: "Live Zoom sessions", color: "text-blue-500" },
  { icon: Users, text: "Small cohort for personal attention", color: "text-violet-500" },
  { icon: Rocket, text: "Skip the learning curve", color: "text-rose-500" },
];

interface CoachingSession {
  id: string;
  cohort_name: string;
  week_number: number;
  session_title: string;
  session_date: string;
  start_time: string;
  end_time: string;
  status: string;
}

export function GroupCoachingEnrollment() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [providerType, setProviderType] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  // Fetch available sessions from DB
  const { data: sessions } = useQuery({
    queryKey: ["availableCoachingSessions"],
    queryFn: async () => {
      const today = format(new Date(), "yyyy-MM-dd");
      const { data, error } = await (supabase
        .from("group_coaching_sessions" as any)
        .select("*")
        .gte("session_date", today)
        .eq("status", "scheduled")
        .order("session_date", { ascending: true }) as any);
      if (error) throw error;
      return (data || []) as CoachingSession[];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !name) {
      toast({
        title: "Required fields",
        description: "Please enter your name and email to enroll.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("group_coaching_signups" as any)
        .insert({
          email,
          name: name || null,
          provider_type: providerType || null,
          current_phase: selectedSession ? `session:${selectedSession}` : "fast-start",
          source_page: "group-coaching",
        } as any);

      if (error) throw error;

      // Send confirmation email
      const selectedSessionData = availableSessions.find(s => s.id === selectedSession);
      const providerLabel = PROVIDER_TYPES.find(p => p.value === providerType)?.label;
      
      // Fetch zoom link for the selected session
      let zoomLink: string | undefined;
      if (selectedSession) {
        const { data: sessionData } = await supabase
          .from("group_coaching_sessions" as any)
          .select("zoom_join_url")
          .eq("id", selectedSession)
          .single();
        zoomLink = (sessionData as any)?.zoom_join_url || undefined;
      }
      
      try {
        await supabase.functions.invoke("coaching-enrollment-confirmation", {
          body: {
            name,
            email,
            providerType: providerLabel || undefined,
            sessionTitle: selectedSessionData?.session_title || undefined,
            zoomLink,
          },
        });
      } catch (emailErr) {
        console.error("Failed to send confirmation email:", emailErr);
      }

      setIsSubmitted(true);
      toast({
        title: "You're enrolled! 🎉",
        description: "Check your email for orientation details from Dr. Montgomery.",
      });
    } catch (error: any) {
      console.error("Enrollment error:", error);
      toast({
        title: "Something went wrong",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
          <CardContent className="py-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center"
            >
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </motion.div>
            <h3 className="text-xl font-semibold mb-2">You're Enrolled!</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Welcome to the FocusOS Founding Members Orientation. Dr. Lyman Montgomery will send
              you session details and your Zoom link shortly. Get ready to fast-track your agency!
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const availableSessions = sessions || [];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-violet-500/5 to-amber-500/5 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-100 to-primary/20 dark:from-amber-900/40 dark:to-primary/20">
              <Zap className="h-7 w-7 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-xl md:text-2xl">⚡ FAST Start Orientation</CardTitle>
                <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-300 dark:border-amber-700 text-xs">
                  Founding Members
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1.5">
                3-Day Lunch & Learn with <strong className="text-foreground">Dr. Lyman Montgomery</strong> — 
                skip the learning curve and get your agency operational fast.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-2">
            {PROGRAM_BENEFITS.map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-2.5 text-sm"
              >
                <benefit.icon className={`h-4 w-4 ${benefit.color} shrink-0`} />
                <span>{benefit.text}</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Enrollment Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Enroll Now
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Reserve your spot in the FocusOS Founding Members Orientation.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Your Name *</label>
                <Input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="you@agency.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Provider Type</label>
                <Select value={providerType} onValueChange={setProviderType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your provider type" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover z-50">
                    {PROVIDER_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Select Session</label>
                <Select value={selectedSession} onValueChange={setSelectedSession}>
                  <SelectTrigger>
                    <SelectValue placeholder={availableSessions.length > 0 ? "Choose a session" : "No sessions yet — enroll for next cohort"} />
                  </SelectTrigger>
                  <SelectContent className="bg-popover z-50">
                    <SelectItem value="next-cohort">
                      📅 Next Available Cohort
                    </SelectItem>
                    {availableSessions.map((session) => (
                      <SelectItem key={session.id} value={session.id}>
                        <span className="flex items-center gap-2">
                          <span className="font-medium">
                            {format(new Date(session.session_date + "T00:00:00"), "MMM d")}
                          </span>
                          <span className="text-muted-foreground">—</span>
                          <span>{session.session_title}</span>
                          <span className="text-xs text-muted-foreground">
                            ({session.start_time.slice(0, 5)})
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* What you get */}
            <div>
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">What's Included:</h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {FAST_START_BENEFITS.map((benefit, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full gap-2"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enrolling...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  Enroll in FAST Start Orientation
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              You'll receive session details and your Zoom link via email. No spam, ever.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
