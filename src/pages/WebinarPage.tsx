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
  FileCheck,
  AlertTriangle,
  Star
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";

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

    // Update lead behavior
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

  const benefits = [
    "Learn the exact compliance framework used by top-rated agencies",
    "Get actionable checklists you can implement immediately",
    "Discover common citation triggers and how to avoid them",
    "Q&A session with real compliance experts",
  ];

  return (
    <>
      <Helmet>
        <title>Free DODD Compliance Webinar | Focused Driven Compliance</title>
        <meta 
          name="description" 
          content="Join our free live training to master DODD compliance. Learn survey-ready strategies from industry experts." 
        />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background via-purple-500/5 to-background">
        {/* Header */}
        <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              <span className="font-bold">Focused Driven Compliance</span>
            </Link>
            <Badge className="bg-purple-600 text-white">Free Training</Badge>
          </div>
        </header>

        {/* Hero */}
        <section className="container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge className="bg-purple-600/10 text-purple-600 border-purple-600/20">
                <Video className="h-3 w-3 mr-1" />
                Free Live Training
              </Badge>
              
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                {campaign?.name || "DODD Compliance Masterclass"}
              </h1>
              
              <p className="text-xl text-muted-foreground">
                {campaign?.description || "Stop stressing about your next survey. Learn the proven system that's helped 200+ Ohio agencies achieve perfect compliance scores."}
              </p>

              {campaign?.scheduled_date && (
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">
                      {format(new Date(campaign.scheduled_date), "EEEE, MMMM d, yyyy")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-lg">
                    <Clock className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">
                      {format(new Date(campaign.scheduled_date), "h:mm a")} EST
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {benefits.map((benefit, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Registration Card */}
            <Card className="border-purple-500/30 shadow-2xl shadow-purple-500/10">
              <CardContent className="pt-8 pb-8">
                {registered ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold mb-2">You're In!</h3>
                    <p className="text-muted-foreground mb-6">
                      Check your email for webinar access details.
                    </p>
                    <Button 
                      size="lg"
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => window.open(campaign?.registration_url, "_blank")}
                    >
                      Complete Registration
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-6">
                      <Badge className="bg-green-500 text-white mb-4">Limited Seats Available</Badge>
                      <h3 className="text-2xl font-bold">Reserve Your Spot</h3>
                      <p className="text-muted-foreground">Free • Live • Interactive</p>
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
                        className="w-full h-14 text-lg bg-purple-600 hover:bg-purple-700"
                        onClick={handleRegister}
                        disabled={loading || !campaign}
                      >
                        {loading ? "Registering..." : "Save My Seat"}
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </Button>
                    </div>

                    <p className="text-xs text-muted-foreground text-center mt-4">
                      Can't make it live? Register anyway to get the replay!
                    </p>

                    <div className="flex items-center justify-center gap-1 mt-4 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>Join 2,500+ compliance professionals</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* What You'll Learn */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">What You'll Learn</h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <Card>
                <CardContent className="pt-6 text-center">
                  <Shield className="h-12 w-12 text-purple-500 mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">Survey-Ready Framework</h3>
                  <p className="text-sm text-muted-foreground">
                    The exact documentation system that keeps agencies citation-free
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <FileCheck className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">Audit Checklists</h3>
                  <p className="text-sm text-muted-foreground">
                    Download ready-to-use checklists for every compliance area
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">Citation Prevention</h3>
                  <p className="text-sm text-muted-foreground">
                    Common mistakes that trigger citations and how to avoid them
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">What Attendees Say</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {[
                {
                  quote: "This webinar completely changed how we approach compliance. We passed our next survey with zero citations!",
                  name: "Sarah M.",
                  role: "Agency Director, Columbus"
                },
                {
                  quote: "Finally, practical advice we could implement right away. Worth every minute of my time.",
                  name: "Mike T.",
                  role: "Compliance Manager, Cleveland"
                }
              ].map((testimonial, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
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
        <section className="py-16 bg-purple-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Don't Miss This Free Training</h2>
            <p className="text-purple-100 mb-8 max-w-2xl mx-auto">
              Join hundreds of Ohio agency leaders who've transformed their compliance approach.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="text-purple-600"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Reserve Your Spot Now
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t py-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance. All rights reserved.
          </div>
        </footer>
      </div>
    </>
  );
}
