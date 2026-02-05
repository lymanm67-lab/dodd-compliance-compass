import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Palette,
  Building2,
  DollarSign,
  CheckCircle2,
  ArrowRight,
  Shield,
  Users,
  TrendingUp,
  Sparkles,
  Mail,
  Handshake,
  Globe,
} from "lucide-react";

const licensingTiers = [
  {
    name: "Affiliate Partner",
    price: "20% commission",
    description: "Share FocusOS with your network and earn recurring commissions",
    features: ["Unique referral link", "20% recurring commission", "Marketing materials", "Quarterly payouts", "Partner dashboard"],
    ideal: "Consultants, trainers, county board liaisons",
    color: "from-blue-500 to-indigo-600",
  },
  {
    name: "White Label Starter",
    price: "$499/mo",
    description: "Rebrand FocusOS with your agency's logo and colors for internal use",
    features: ["Custom logo & colors", "Custom domain", "Up to 50 users", "Email support", "Branded reports", "Your agency name on all exports"],
    ideal: "Mid-size agencies wanting branded compliance tools",
    color: "from-emerald-500 to-teal-600",
  },
  {
    name: "White Label Enterprise",
    price: "$1,499/mo",
    description: "Full white-label solution to resell to your own clients",
    features: ["Everything in Starter", "Unlimited users", "Multi-tenant management", "Custom onboarding", "API access", "Revenue share model", "Dedicated account manager", "Co-branded marketing"],
    ideal: "Consulting firms, MCOs, state associations",
    color: "from-purple-500 to-violet-600",
  },
];

export default function WhiteLabelPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [interest, setInterest] = useState("");

  const handleSubmit = () => {
    if (!name.trim() || !email.trim()) return toast.error("Please enter name and email");
    toast.success("Application submitted! We'll be in touch within 48 hours.");
    setName("");
    setEmail("");
    setCompany("");
    setInterest("");
  };

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg mb-4">
              <Palette className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">White Label & Affiliate Program</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Market FocusOS under your own brand or earn recurring revenue as an affiliate partner
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">10,500+</p><p className="text-xs text-muted-foreground">Target Providers</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">$37.8M</p><p className="text-xs text-muted-foreground">Annual TAM</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">3</p><p className="text-xs text-muted-foreground">States (Phase 1)</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">20%</p><p className="text-xs text-muted-foreground">Affiliate Commission</p></CardContent></Card>
          </div>

          {/* Licensing Tiers */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {licensingTiers.map((tier) => (
              <Card key={tier.name} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <div className={`h-1.5 rounded-t-lg bg-gradient-to-r ${tier.color}`} />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{tier.name}</CardTitle>
                  <p className="text-2xl font-bold text-foreground">{tier.price}</p>
                  <p className="text-xs text-muted-foreground">{tier.description}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    {tier.features.map((f) => (
                      <div key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                        <span className="text-muted-foreground">{f}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-[10px] text-muted-foreground">
                      <strong>Ideal for:</strong> {tier.ideal}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Application Form */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/80">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Handshake className="h-5 w-5 text-primary" /> Apply for Partnership
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <Input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Input placeholder="Company / Organization" value={company} onChange={(e) => setCompany(e.target.value)} />
              <Textarea placeholder="Which tier interests you? Tell us about your use case..." value={interest} onChange={(e) => setInterest(e.target.value)} rows={3} />
              <Button onClick={handleSubmit} className="w-full gap-2">
                <Mail className="h-4 w-4" /> Submit Application
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
