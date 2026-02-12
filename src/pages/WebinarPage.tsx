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
  Star,
  UserCircle,
  Zap
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import CountdownTimer from "@/components/CountdownTimer";
import founderPhoto from "@/assets/founder-photo.png";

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
  const [spotsClaimed, setSpotsClaimed] = useState(0);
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

    const fetchSpots = async () => {
      const result = await (supabase
        .from("leads") as any)
        .select("*", { count: "exact", head: true })
        .eq("source", "beta-signup");
      setSpotsClaimed(result.count || 0);
    };

    fetchActiveCampaign();
    fetchSpots();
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

  const spotsRemaining = Math.max(0, 50 - spotsClaimed);

  return (
    <>
      <Helmet>
        <title>From 40 Hours to 5: Audit-Proof Your Ohio Agency — Live Demo</title>
        <meta 
          name="description" 
          content="Live demo: automate EVV, billing & compliance in one simple platform. Feb 24 at 11 AM EST. Free 30-day beta access." 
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
                From 40 Hours to 5:{" "}
                <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                  How to Audit-Proof Your DODD Agency
                </span>
              </h1>
              
              <p className="text-xl text-muted-foreground">
                I spent <strong>40+ hours</strong> prepping for every DODD survey. Early testers cut that to <strong>under 5</strong>. Now I need <strong>50 Ohio agencies</strong> to beta test it — free for 30 days.
              </p>

              {/* Countdown Timer */}
              {campaign?.scheduled_date && (
                <div className="space-y-3">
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
                  <CountdownTimer targetDate={new Date(campaign.scheduled_date)} />
                </div>
              )}

              <div className="space-y-3">
                {[
                  "Cut audit prep from 40 hours to under 5",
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
                          {spotsRemaining} of 50 Beta Spots Remaining
                        </Badge>
                        <h3 className="text-2xl font-bold">Get My Free Beta Access</h3>
                        <p className="text-muted-foreground text-sm">Live Demo + 30 Days Free + No Credit Card</p>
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
                          {loading ? "Registering..." : "Get My Free Beta Access →"}
                          <ArrowRight className="h-5 w-5 ml-2" />
                        </Button>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-4">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full transition-all"
                            style={{ width: `${Math.min(100, (spotsClaimed / 50) * 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground text-center mt-2">
                          {spotsClaimed} providers have already joined — {spotsRemaining} spots left
                        </p>
                      </div>

                      <p className="text-xs text-muted-foreground text-center mt-3">
                        Can't make it live? Register anyway to get the replay + free access!
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Meet the Founder */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">
              <div className="flex flex-col items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20">
                  <img src={founderPhoto} alt="Founder of FocusOS" className="w-full h-full object-cover object-top" />
                </div>
                <p className="font-bold mt-3 text-center">The Founder</p>
                <p className="text-xs text-muted-foreground text-center">Former HCBS Provider</p>
                <p className="text-xs text-muted-foreground text-center">Founder, FocusOS</p>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Why I Built This</h2>
                <p className="text-muted-foreground">
                  I ran an HCBS agency for years. Every survey season was the same — 40+ hours digging through binders, 
                  chasing EVV records, double-checking billing, and praying I didn't miss something that would trigger a citation.
                </p>
                <p className="text-muted-foreground">
                  I built <strong>FocusOS</strong> because no one else was building what we actually needed. 
                  Not a generic EHR. Not another expensive consultant. A purpose-built toolkit for DODD providers.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="outline" className="gap-1"><Zap className="h-3 w-3" /> Former Provider</Badge>
                  <Badge variant="outline" className="gap-1"><Shield className="h-3 w-3" /> DODD Certified</Badge>
                  <Badge variant="outline" className="gap-1"><Users className="h-3 w-3" /> Ohio-Based</Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What This Demo Covers */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">What Happens on Feb 24</h2>
            <p className="text-center text-muted-foreground mb-10 max-w-xl mx-auto">
              60 minutes. No slides. Just a real walkthrough of the platform.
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

        {/* Impact Numbers */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-10">The Real Cost of "Getting By"</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
              {[
                { stat: "$1,200+", label: "Lost per missed EVV billing window", color: "text-destructive" },
                { stat: "40+ hrs", label: "Spent prepping for each survey", color: "text-primary" },
                { stat: "4-6 tools", label: "Average systems per agency", color: "text-primary" },
                { stat: "$15K", label: "Potential remediation costs", color: "text-destructive" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="text-center h-full">
                    <CardContent className="pt-6">
                      <p className={`text-3xl font-bold ${item.color}`}>{item.stat}</p>
                      <p className="text-sm text-muted-foreground mt-2">{item.label}</p>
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
                { q: "Is this a sales pitch?", a: "No. This is a working session — I demo, you decide. I need real feedback more than I need customers right now." },
                { q: "What's the catch?", a: "There isn't one. You use the platform for 30 days, tell me what works and what doesn't. Don't like it? Delete your account in one click. We'll never auto-bill you." },
                { q: "Why are you giving it away for free?", a: "Because the best software is built by listening to the people who use it. Your feedback is worth more to me than a subscription payment right now." },
                { q: "What happens after 30 days?", a: "Keep the free tier forever — Snapshot, dashboard, and basic tools stay free. Upgrade only if you want EVV, billing, mock audits, and the full platform." },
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
            <h2 className="text-3xl font-bold text-center mb-10">What Former Clients Are Saying</h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                {
                  quote: "The Compliance Snapshot found 4 gaps our consultant missed. We fixed them before the survey team even showed up.",
                  name: "Shelly Montgomery",
                  role: "Agape Home Health Services",
                  result: "Scored 92% on their survey"
                },
                {
                  quote: "We went from 6 different tools and 3 spreadsheets to one platform. My staff actually uses it — that's the real win.",
                  name: "Theresa Battles",
                  role: "Abundant Charities, Burton",
                  result: "Saves 15+ hours/month"
                },
                {
                  quote: "I was skeptical about 'free' anything. But the mock audit alone was worth signing up. Found issues I didn't know existed.",
                  name: "Wanda Harris",
                  role: "Community Habitation",
                  result: "Zero citations on last survey"
                }
              ].map((testimonial, i) => (
                <Card key={i} className="h-full">
                  <CardContent className="pt-6 flex flex-col h-full">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="italic mb-4 flex-1">"{testimonial.quote}"</p>
                    <div className="border-t pt-3">
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                      <Badge variant="outline" className="mt-2 text-xs text-emerald-600 border-emerald-300">
                        ✅ {testimonial.result}
                      </Badge>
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
            <p className="opacity-80 mb-4 max-w-2xl mx-auto">
              {spotsRemaining} of 50 spots remaining. 30 days free. Your feedback builds the future of DODD compliance software.
            </p>
            <p className="opacity-60 mb-8 text-sm">
              🔒 No credit card. Delete your account anytime in one click. Zero risk.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Get My Free Beta Access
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
