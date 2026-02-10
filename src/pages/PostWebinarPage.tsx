import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { CheckCircle, ArrowRight, Gift, BarChart3, Shield, Users, Zap, Clock, Star, PlayCircle } from "lucide-react";
import { motion } from "framer-motion";

const FREE_FEATURES = [
  { icon: BarChart3, label: "FocusOS Snapshot Assessment", description: "See exactly where your agency stands on compliance" },
  { icon: Shield, label: "Command Center Dashboard", description: "Your centralized compliance hub" },
  { icon: Users, label: "MUI Reporting Guide", description: "Step-by-step Major Unusual Incident guidance" },
  { icon: Zap, label: "Waiver Comparison Tool", description: "Compare IO, Level 1, and SELF waivers side-by-side" },
  { icon: Star, label: "Paperwork Playbook", description: "Templates and checklists for audit-ready documentation" },
  { icon: Clock, label: "Billable Services Guide", description: "Maximize reimbursable hours with proper coding" },
];

const NEXT_STEPS = [
  { step: 1, title: "Create your free account", description: "Takes 30 seconds — no credit card required" },
  { step: 2, title: "Run your Snapshot", description: "Answer 10 questions to see your compliance score" },
  { step: 3, title: "Get your action plan", description: "Personalized recommendations based on your results" },
];

const OBJECTION_HANDLERS = [
  { question: "I need to talk to my team first", answer: "Perfect — start with the free Snapshot and share the results with your team. It's the fastest way to show them why this matters." },
  { question: "I'm not sure we need this", answer: "That's exactly what the Snapshot is for. In 5 minutes you'll know if you have compliance gaps — and most agencies are surprised by what they find." },
  { question: "We already have systems in place", answer: "Great! The Snapshot will validate that. If you're already compliant, it'll confirm it. If there are gaps, you'll catch them before DODD does." },
];

export default function PostWebinarPage() {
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
              <Badge variant="secondary" className="mb-4 bg-primary/10 text-primary border-primary/20">
                <Gift className="h-3 w-3 mr-1" />
                As Promised — Your Free Gift
              </Badge>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
                I Promised You a Gift —{" "}
                <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-clip-text text-transparent">
                  Here It Is
                </span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
                I keep my commitments. As promised during the webinar, here's your free access to FocusOS — 
                no credit card, no catch, no expiration. Start seeing where your agency stands today.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/?signup=free">
                  <Button size="lg" className="gap-2 text-lg px-8 w-full sm:w-auto">
                    Create Free Account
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

        {/* What's Included Free */}
        <section className="py-10">
          <div className="container px-4 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Everything You Get — Free Forever</h2>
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
        <section className="py-10 bg-muted/30">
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
              <Link to="/?signup=free">
                <Button size="lg" className="gap-2">
                  Start Your Free Snapshot
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Objection Handlers */}
        <section className="py-10">
          <div className="container px-4 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Common Questions After the Webinar</h2>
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

        {/* Upgrade Path */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-3">Ready for More?</h2>
            <p className="text-muted-foreground mb-6">
              When you're ready to unlock the full toolkit — Mock Audits, EVV, Billing, Staff Onboarding, 
              and more — upgrade anytime with a 15-day free trial.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/?signup=free">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  Start Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/pricing#pricing-cards">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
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
