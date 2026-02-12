import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Video, 
  Calendar, 
  Clock, 
  CheckCircle, 
  Users,
  ArrowRight,
  Shield,
  FlaskConical,
  Monitor,
  MessageSquare,
  Star
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface WebinarCampaign {
  id: string;
  name: string;
  webinar_id: string;
  registration_url: string;
  scheduled_date: string | null;
  description: string | null;
}

export default function WebinarPage() {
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

    const urlParams = new URLSearchParams(window.location.search);

    const { error } = await supabase.from("webinar_registrations").insert({
      email,
      name: name || null,
      webinar_id: campaign.webinar_id,
      webinar_name: campaign.name,
      webinar_url: campaign.registration_url,
      source: "dedicated-page",
      utm_source: urlParams.get("utm_source"),
      utm_medium: urlParams.get("utm_medium"),
      utm_campaign: urlParams.get("utm_campaign"),
    });

    if (error && !error.message.includes("duplicate")) {
      console.error("Registration error:", error);
    }

    await supabase.from("lead_behavior_segments").upsert({
      email,
      segment: "webinar_registrant",
      webinar_registrations: 1,
      last_webinar_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    }, { onConflict: "email" });

    setLoading(false);
    setRegistered(true);

    toast({
      title: "You're registered!",
      description: "Redirecting to complete your registration...",
    });

    setTimeout(() => {
      window.open(campaign.registration_url, "_blank");
    }, 1500);
  };

  const agendaItems = [
    { icon: Monitor, label: "Live Demo", desc: "See FocusOS in action — EVV, billing, mock audits, and more" },
    { icon: MessageSquare, label: "Live Q&A", desc: "Ask anything about the platform or DODD compliance" },
    { icon: FlaskConical, label: "Free Beta Access", desc: "Get 30 days free immediately — no credit card required" },
  ];

  return (
    <>
      <Helmet>
        <title>Live Demo: DODD Compliance Software | FocusOS Beta</title>
        <meta 
          name="description" 
          content="Watch a live demo of FocusOS — the all-in-one DODD compliance platform. Get free 30-day beta access. No pitch, just a walkthrough." 
        />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
        {/* Header */}
        <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              <span className="font-bold">FocusOS</span>
            </Link>
            <Badge className="bg-emerald-600 text-white gap-1">
              <FlaskConical className="h-3 w-3" />
              Beta Testers Wanted
            </Badge>
          </div>
        </header>

        {/* Hero */}
        <section className="container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Badge className="bg-primary/10 text-primary border-primary/20">
                <Video className="h-3 w-3 mr-1" />
                Live Product Demo — Not a Sales Pitch
              </Badge>
              
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                See the Software.{" "}
                <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                  Test It Free.
                </span>
              </h1>
              
              <p className="text-xl text-muted-foreground">
                I built the compliance tool I wished I had as a provider. Now I need <strong>50 Ohio DODD agencies</strong> to beta test it — completely free for 30 days.
              </p>

              {campaign?.scheduled_date && (
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span className="font-medium">
                      {format(new Date(campaign.scheduled_date), "EEEE, MMMM d, yyyy")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-lg">
                    <Clock className="h-5 w-5 text-primary" />
                    <span className="font-medium">
                      {format(new Date(campaign.scheduled_date), "h:mm a")} EST
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {[
                  "Not a pitch — a transparent product walkthrough",
                  "Get free 30-day beta access on the spot",
                  "Your feedback shapes what we build next",
                  "No credit card required — free tier stays free forever",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Registration Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-primary/30 shadow-2xl shadow-primary/10">
                <CardContent className="pt-8 pb-8">
                  {registered ? (
                    <div className="text-center py-8">
                      <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold mb-2">You're In! 🎉</h3>
                      <p className="text-muted-foreground mb-6">
                        Check your email for the demo link. See you on the 24th!
                      </p>
                      <Button 
                        size="lg"
                        className="bg-primary hover:bg-primary/90"
                        onClick={() => window.open(campaign?.registration_url, "_blank")}
                      >
                        Complete Registration
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="text-center mb-6">
                        <Badge className="bg-emerald-500 text-white mb-3">
                          <Users className="h-3 w-3 mr-1" />
                          Limited to 50 Beta Testers
                        </Badge>
                        <h3 className="text-2xl font-bold">Reserve Your Spot</h3>
                        <p className="text-muted-foreground text-sm">Live Demo + Free Beta Access</p>
                      </div>

                      <div className="space-y-4">
                        <Input
                          placeholder="Your name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="h-12"
                        />
                        <Input
                          type="email"
                          placeholder="Your email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-12"
                        />
                        <Button 
                          className="w-full h-14 text-lg bg-primary hover:bg-primary/90"
                          onClick={handleRegister}
                          disabled={loading || !campaign}
                        >
                          {loading ? "Registering..." : "Save My Spot + Get Beta Access"}
                          <ArrowRight className="h-5 w-5 ml-2" />
                        </Button>
                      </div>

                      <p className="text-xs text-muted-foreground text-center mt-4">
                        Can't make it live? Register anyway to get the replay + free access!
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* What This Demo Covers */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">What Happens on Feb 24</h2>
            <p className="text-center text-muted-foreground mb-10 max-w-xl mx-auto">
              30 minutes. No slides. Just a real walkthrough of the platform.
            </p>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {agendaItems.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="pt-6 text-center">
                      <item.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                      <h3 className="font-bold text-lg mb-2">{item.label}</h3>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Transparency Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-center mb-10">Let's Be Upfront</h2>
            <div className="space-y-4">
              {[
                { q: "Is this a sales pitch?", a: "No. This is a product demo. I built software for DODD providers and I need real feedback. You get free access, I get honest opinions." },
                { q: "What's the catch?", a: "There isn't one. You use the platform for 30 days, tell me what works and what doesn't. After 30 days, keep using the free tier forever or upgrade if you want more." },
                { q: "Why are you giving it away for free?", a: "Because the best software is built by listening to the people who use it. Your feedback is more valuable to me right now than a subscription payment." },
              ].map((item, i) => (
                <Card key={i}>
                  <CardContent className="p-5">
                    <p className="font-bold mb-1">{item.q}</p>
                    <p className="text-sm text-muted-foreground">{item.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-10">What Providers Are Saying</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {[
                {
                  quote: "Finally, someone who actually understands what we deal with every day. This tool feels like it was built by someone who's been in the trenches.",
                  name: "Sarah M.",
                  role: "Agency Director, Columbus"
                },
                {
                  quote: "The compliance snapshot alone saved us hours of guesswork. We knew exactly where to focus before our survey.",
                  name: "Mike T.",
                  role: "Compliance Manager, Cleveland"
                }
              ].map((testimonial, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="italic mb-4">"{testimonial.quote}"</p>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Join the Live Demo — Get Free Access</h2>
            <p className="opacity-80 mb-8 max-w-2xl mx-auto">
              50 spots. 30 days free. Your feedback builds the future of DODD compliance software.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Reserve My Spot
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </section>

        <footer className="border-t py-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance, LLC. All rights reserved.
          </div>
        </footer>
      </div>
    </>
  );
}
