import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Crown, Building2, Shield, ArrowRight, Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StepProps {
  formData: any;
  updateFormData: (key: string, value: any) => void;
}

const TIERS = [
  {
    id: "pro",
    name: "Pro",
    price: "$49/mo",
    seats: "1 seat (you)",
    icon: Users,
    color: "from-blue-500 to-cyan-500",
    badge: "bg-blue-100 text-blue-900 border-blue-200",
    features: [
      "Single-user account",
      "Upgrade to add team members",
      "Full compliance + AI tools",
    ],
    cta: "Upgrade to Agency to invite team",
    canInvite: false,
  },
  {
    id: "agency",
    name: "Agency",
    price: "$149/mo",
    seats: "Up to 5 seats ($50/seat after)",
    icon: Building2,
    color: "from-emerald-500 to-teal-500",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    features: [
      "Invite QA Leads, DSPs, Admins",
      "Role-based permissions (RBAC)",
      "Shared compliance dashboard",
    ],
    cta: "Go to Team page → Invite Member",
    canInvite: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    seats: "Unlimited seats",
    icon: Crown,
    color: "from-purple-500 to-pink-500",
    badge: "bg-purple-100 text-purple-900 border-purple-200",
    features: [
      "Multi-location org charts",
      "SSO + custom roles",
      "Dedicated success manager",
    ],
    cta: "Contact us to provision seats",
    canInvite: true,
  },
];

const STEPS = [
  { num: 1, title: "Open the Team page", detail: "Sidebar → Sustain → Team, or click the button below." },
  { num: 2, title: "Click 'Invite Member'", detail: "Top-right of the Team page." },
  { num: 3, title: "Enter email + assign role", detail: "Owner, QA Lead, DSP, or Admin. Roles control what they can see and edit." },
  { num: 4, title: "Send invite", detail: "They get an email with a sign-up link tied to your agency." },
];

export function InviteTeamStep({ formData, updateFormData }: StepProps) {
  const navigate = useNavigate();
  const selectedTier: string = formData.subscriptionTier || "agency";

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 mb-3">
          <Users className="w-6 h-6 text-primary-foreground" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Invite Your Team</h3>
        <p className="text-sm text-foreground mt-1">
          Pick your plan to see how to add users. You can skip and do this later.
        </p>
      </div>

      {/* Tier picker */}
      <div className="grid gap-3 md:grid-cols-3">
        {TIERS.map((tier) => {
          const Icon = tier.icon;
          const active = selectedTier === tier.id;
          return (
            <motion.button
              key={tier.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateFormData("subscriptionTier", tier.id)}
              className={`text-left rounded-xl border-2 p-4 transition-all ${
                active ? "border-primary bg-primary/5 shadow-md" : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tier.color} flex items-center justify-center mb-2`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-foreground">{tier.name}</span>
                <Badge variant="outline" className={tier.badge}>{tier.price}</Badge>
              </div>
              <p className="text-xs text-foreground">{tier.seats}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Selected tier detail */}
      {TIERS.filter((t) => t.id === selectedTier).map((tier) => (
        <Card key={tier.id} className="p-5 border-2 border-primary/20 bg-gradient-to-br from-background to-primary/5">
          <div className="flex items-start gap-3 mb-4">
            <Shield className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">{tier.name} plan: {tier.seats}</p>
              <ul className="mt-2 space-y-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {tier.canInvite ? (
            <>
              <div className="space-y-2 mb-4">
                <p className="text-sm font-semibold text-foreground">How to add a user:</p>
                {STEPS.map((s) => (
                  <div key={s.num} className="flex gap-3 p-2 rounded-md bg-muted/40">
                    <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center shrink-0">
                      {s.num}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.title}</p>
                      <p className="text-xs text-foreground">{s.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                onClick={() => navigate("/teams")}
                className="w-full"
                size="sm"
              >
                <Mail className="w-4 h-4 mr-2" />
                {tier.cta}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </>
          ) : (
            <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-sm text-slate-900">
              <p className="font-medium">Pro is single-user.</p>
              <p className="text-xs mt-1">Upgrade to Agency or Enterprise on the Pricing page to unlock team invites.</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => navigate("/pricing")}
              >
                View pricing
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
