import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Shield,
  ArrowRight,
  CheckCircle,
  Users,
  BarChart3,
  FileCheck,
  Zap,
  Clock,
  Star,
  FlaskConical,
  CreditCard,
} from "lucide-react";

const BETA_FEATURES = [
  { icon: BarChart3, label: "Compliance Snapshot", desc: "See your agency score in 5 minutes" },
  { icon: Shield, label: "Mock Audit Simulator", desc: "Catch gaps before the state does" },
  { icon: FileCheck, label: "EVV + Billing Tools", desc: "Track visits and manage claims" },
  { icon: Users, label: "Staff Onboarding Hub", desc: "Training matrix and certification tracking" },
  { icon: Zap, label: "30-Day Roadmap", desc: "Personalized compliance action plan" },
  { icon: Star, label: "Direct Support Line", desc: "Your feedback shapes the product" },
];

const TIMELINE = [
  { day: "Day 1-3", task: "Run your Compliance Snapshot", color: "#6d28d9" },
  { day: "Day 4-10", task: "Set up EVV and add your staff", color: "#6d28d9" },
  { day: "Day 11-20", task: "Run mock audits and billing workflows", color: "#6d28d9" },
  { day: "Day 21-30", task: "Share feedback — keep using free forever", color: "#22c55e" },
];

export default function BetaSignupPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [agency, setAgency] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email) {
      toast({ title: "Email required", variant: "destructive" });
      return;
    }

    setLoading(true);

    // Track as lead
    const urlParams = new URLSearchParams(window.location.search);
    const nameParts = (name || "").split(" ");
    await supabase.from("leads").upsert({
      email,
      first_name: nameParts[0] || "Beta",
      last_name: nameParts.slice(1).join(" ") || "Tester",
      agency_name: agency || "Unknown",
      source: "beta-signup",
      status: "new",
    }, { onConflict: "email" });

    // Tag in behavior segments
    await supabase.from("lead_behavior_segments").upsert({
      email,
      segment: "beta_tester",
      last_activity_at: new Date().toISOString(),
    }, { onConflict: "email" });

    setLoading(false);
    setSubmitted(true);

    toast({
      title: "You're in! 🎉",
      description: "Redirecting you to create your free account...",
    });

    setTimeout(() => {
      navigate("/?signup=free");
    }, 2000);
  };

  return (
    <>
      <Helmet>
        <title>Beta Test FocusOS Free for 30 Days | DODD Compliance Software</title>
        <meta
          name="description"
          content="Join 15 Ohio DODD providers beta testing FocusOS — the all-in-one compliance platform. 30 days free, no credit card required."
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
              Beta Program
            </Badge>
          </div>
        </header>

        {/* Hero */}
        <section className="container mx-auto px-4 py-16 lg:py-20">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                <FlaskConical className="h-3 w-3 mr-1" />
                Limited to 15 Providers
              </Badge>

              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                Beta Test the{" "}
                <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                  Future of DODD Compliance
                </span>
              </h1>

              <p className="text-xl text-muted-foreground">
                30 days of full access. No credit card. No commitment. Just honest feedback from real providers like you.
              </p>

              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-semibold text-sm">No credit card required — ever</p>
                  <p className="text-xs text-muted-foreground">Free for 30 days, then stay on the free tier forever</p>
                </div>
              </div>

              <div className="space-y-2">
                {["Full platform access (EVV, billing, mock audits, staff tools)",
                  "Compliance Snapshot with personalized action plan",
                  "Direct support from the founder",
                  "Your feedback shapes what we build next",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Signup Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="border-emerald-500/30 shadow-2xl shadow-emerald-500/10">
                <CardContent className="pt-8 pb-8">
                  {submitted ? (
                    <div className="text-center py-8">
                      <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold mb-2">Welcome to the Beta! 🎉</h3>
                      <p className="text-muted-foreground mb-4">
                        Redirecting you to create your free account...
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="text-center mb-6">
                        <Badge className="bg-emerald-500 text-white mb-3">
                          <Clock className="h-3 w-3 mr-1" />
                          Only 15 Spots Available
                        </Badge>
                        <h3 className="text-2xl font-bold">Join the Beta</h3>
                        <p className="text-muted-foreground text-sm">Free • 30 Days • No Credit Card</p>
                      </div>

                      <div className="space-y-3">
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
                        <Input
                          placeholder="Agency name (optional)"
                          value={agency}
                          onChange={(e) => setAgency(e.target.value)}
                          className="h-12"
                        />
                        <Button
                          className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-700"
                          onClick={handleSubmit}
                          disabled={loading}
                        >
                          {loading ? "Joining..." : "Get Free Beta Access"}
                          <ArrowRight className="h-5 w-5 ml-2" />
                        </Button>
                      </div>

                      <p className="text-xs text-muted-foreground text-center mt-4">
                        No credit card required. Free tier stays free forever.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* What You Get */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">Everything You Get as a Beta Tester</h2>
            <p className="text-center text-muted-foreground mb-10 max-w-xl mx-auto">
              Full access to every feature. Your only job is to use it and tell us what you think.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {BETA_FEATURES.map((f, i) => (
                <motion.div
                  key={f.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="h-full hover:border-emerald-500/30 transition-colors">
                    <CardContent className="p-4 flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        <f.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{f.label}</p>
                        <p className="text-xs text-muted-foreground">{f.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 30-Day Timeline */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-center mb-10">Your 30-Day Beta Roadmap</h2>
            <div className="space-y-3">
              {TIMELINE.map((t, i) => (
                <motion.div
                  key={t.day}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ backgroundColor: t.color }}
                      >
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{t.day}</p>
                        <p className="text-sm text-muted-foreground">{t.task}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 bg-emerald-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Help Us Build the Perfect Tool</h2>
            <p className="text-emerald-100 mb-8 max-w-2xl mx-auto">
              You know what DODD providers actually need. We built the platform. Together, we'll make it perfect.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="text-emerald-700"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Join the Beta — It's Free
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
