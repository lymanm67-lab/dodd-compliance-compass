import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, ArrowRight, Gift, BarChart3, Shield, Users, Zap, Clock, Star, PlayCircle, MessageCircle, UserCircle, CreditCard, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import founderPhoto from "@/assets/founder-photo.png";

const FREE_FEATURES = [
  { icon: BarChart3, label: "FocusOS Snapshot Assessment", description: "See exactly where your agency stands on compliance" },
  { icon: Shield, label: "Mock Audit Simulator", description: "Catch gaps before the state does" },
  { icon: Users, label: "Staff Onboarding Hub", description: "Training matrix and certification tracking" },
  { icon: Zap, label: "EVV + Billing Tools", description: "Track visits and manage claims in one place" },
  { icon: Star, label: "30-Day Compliance Roadmap", description: "Step-by-step plan personalized to your agency" },
  { icon: Clock, label: "Direct Founder Support", description: "Your feedback shapes what we build next" },
];

const NEXT_STEPS = [
  { step: 1, title: "Watch the replay (if you haven't)", description: "30-minute walkthrough — see every feature in action" },
  { step: 2, title: "Create your free account", description: "Takes 30 seconds — no credit card required" },
  { step: 3, title: "Run your Snapshot", description: "Answer 10 questions → see your compliance score in 5 minutes" },
];

const ATTENDEE_REACTIONS = [
  { quote: "Wait — this actually tracks EVV AND billing in one place?", name: "Live attendee", emoji: "🤯" },
  { quote: "The mock audit feature alone is worth it. I need this before our next survey.", name: "Live attendee", emoji: "🛡️" },
  { quote: "I've been looking for something like this for 2 years.", name: "Live attendee", emoji: "🎯" },
  { quote: "No credit card? I'm signing up right now.", name: "Live attendee", emoji: "✅" },
];

const OBJECTION_HANDLERS = [
  { question: "Is this really free?", answer: "Yes — 30 days of full access, no credit card required. After 30 days, keep using the free tier forever or upgrade if you want the full toolkit. We can't charge you — we don't even have your card." },
  { question: "What do you need from me?", answer: "Just your honest feedback. Use the platform, tell me what works and what doesn't. A 10-minute survey at the end is all I ask. Beta testers also vote on the next 3 features we build." },
  { question: "I need to talk to my team first", answer: "Perfect — start with the free Snapshot and share the results with your team. It takes 5 minutes and shows your compliance score instantly. That's the fastest way to demonstrate the value." },
  { question: "What if I don't like it?", answer: "Delete your account in one click. No phone calls, no retention tactics, no guilt. We'll never auto-bill you. Ever." },
];

export default function PostWebinarPage() {
  const [spotsClaimed, setSpotsClaimed] = useState(0);

  useEffect(() => {
    const fetchSpots = async () => {
      const result = await (supabase
        .from("leads") as any)
        .select("*", { count: "exact", head: true })
        .eq("source", "beta-signup");
      setSpotsClaimed(result.count || 0);
    };
    fetchSpots();
  }, []);

  const spotsRemaining = Math.max(0, 50 - spotsClaimed);

  return (
    <>
      <Helmet>
        <title>Get Started Free — FocusOS for HCBS Providers</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
        {/* Hero */}
        <section className="py-10">
          <div className="container px-4 max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="secondary" className="mb-4 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                <Gift className="h-3 w-3 mr-1" />
                {spotsRemaining} of 50 Beta Spots Remaining
              </Badge>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
                Welcome to the{" "}
                <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-clip-text text-transparent">
                  FocusOS Beta
                </span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
                As promised — your free 30-day beta access. No credit card. No catch. 
                Early testers are cutting audit prep from <strong>40 hours to under 5</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/beta">
                  <Button size="lg" className="gap-2 text-lg px-8 w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700">
                    Get My Free Beta Access
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <a href="https://event.webinarjam.com/nkygr/replay/zqgm9sxza1zhl7f24" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                    <PlayCircle className="h-5 w-5" />
                    Watch the Replay
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Replay Embed */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">📹 Watch the Full Demo</h2>
            <div className="aspect-video rounded-xl overflow-hidden border shadow-lg bg-background">
              <iframe
                src="https://event.webinarjam.com/nkygr/replay/zqgm9sxza1zhl7f24"
                className="w-full h-full"
                allowFullScreen
                title="FocusOS Demo Replay"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-3">
              30-minute walkthrough — see the Compliance Snapshot, Mock Audit, EVV, and billing tools in action
            </p>
          </div>
        </section>

        {/* Attendee Reactions */}
        <section className="py-10">
          <div className="container px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-2">What Attendees Said During the Demo</h2>
            <p className="text-center text-muted-foreground mb-6">Real reactions from the live session</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {ATTENDEE_REACTIONS.map((reaction, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-4 flex items-start gap-3">
                      <span className="text-2xl shrink-0">{reaction.emoji}</span>
                      <div>
                        <p className="italic text-sm">"{reaction.quote}"</p>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" /> {reaction.name}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* What's Included Free */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Everything You Get — Free for 30 Days</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FREE_FEATURES.map((feature, i) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                >
                  <Card className="h-full hover:border-primary/30 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                          <feature.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">{feature.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{feature.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-10">
          <div className="container px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">3 Steps to Get Started</h2>
            <div className="space-y-4">
              {NEXT_STEPS.map((step, i) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.4 }}
                >
                  <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0">
                        {step.step}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{step.title}</p>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link to="/beta">
                <Button size="lg" className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                  Get My Free Beta Access
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Zero Risk */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Zero-Risk Guarantee</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { icon: CreditCard, title: "No Credit Card", desc: "We can't charge you even if we wanted to" },
                { icon: Trash2, title: "One-Click Delete", desc: "Delete your account anytime — no hoops" },
                { icon: Star, title: "Free Forever Tier", desc: "Snapshot + dashboard stay free permanently" },
              ].map((item, i) => (
                <Card key={i} className="text-center">
                  <CardContent className="pt-6">
                    <item.icon className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                    <p className="font-bold text-sm">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Objection Handlers */}
        <section className="py-10">
          <div className="container px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Common Questions</h2>
            <div className="space-y-3">
              {OBJECTION_HANDLERS.map((item, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      "{item.question}"
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 pl-11">
                    <p className="text-sm text-muted-foreground">{item.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-10 bg-emerald-600 text-white">
          <div className="container px-4 max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-3">Ready to See What You've Been Missing?</h2>
            <p className="text-emerald-100 mb-2">
              {spotsRemaining} of 50 spots remaining. Most providers are surprised by their Snapshot results — in a good way.
            </p>
            <p className="text-emerald-200 text-sm mb-6">
              No credit card • Delete anytime • Free tier forever
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/beta">
                <Button size="lg" variant="secondary" className="gap-2 w-full sm:w-auto text-emerald-700">
                  Get My Free Beta Access
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/pricing#pricing-cards">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10">
                  Compare All Plans
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
