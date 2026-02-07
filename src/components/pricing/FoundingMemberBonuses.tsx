import { Crown, Headset, Star, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FoundingMemberBadge } from "./FoundingMemberBadge";

const bonusCards = [
  {
    icon: DollarSign,
    title: "Founding Member Pricing",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-500",
    borderColor: "border-emerald-500/30 hover:border-emerald-500/50",
    dotColor: "bg-emerald-500",
    items: [
      "Lock in founding member rates on any tier",
      "Starter: $247/quarter (vs. $327 standard) – Save $320/year",
      "Growth: $497/quarter (vs. $627 standard) – Save $520/year",
      "Professional: $847/quarter (vs. $1,047 standard) – Save $800/year",
      "Price guaranteed for life",
    ],
  },
  {
    icon: Star,
    title: "VIP Onboarding Experience",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-500",
    borderColor: "border-amber-500/30 hover:border-amber-500/50",
    dotColor: "bg-amber-500",
    items: [
      "Personal kickoff call with Dr. Montgomery",
      "Custom implementation roadmap for your agency",
      "Priority training for your entire team",
      "Dedicated onboarding specialist",
    ],
  },
  {
    icon: Headset,
    title: "Priority Support",
    iconBg: "bg-blue-500/15",
    iconColor: "text-blue-500",
    borderColor: "border-blue-500/30 hover:border-blue-500/50",
    dotColor: "bg-blue-500",
    items: [
      "Direct access to our team",
      "Priority onboarding and training",
      "Dedicated support channel",
      "Skip-the-line customer service",
      "Monthly office hours with Dr. Montgomery",
      "Early access to new features and updates",
    ],
  },
  {
    icon: Crown,
    title: "Exclusive Recognition",
    iconBg: "bg-violet-500/15",
    iconColor: "text-violet-500",
    borderColor: "border-violet-500/30 hover:border-violet-500/50",
    dotColor: "bg-violet-500",
    items: [
      "Founding Member badge on your profile",
      "Featured in our success stories and case studies",
      "25% discount on all future FocusOS products and services",
      "25% discount on consulting services",
      "Exclusive invites to founding member events",
      "First access to beta features",
      "Lifetime founding member status",
    ],
  },
];

export function FoundingMemberBonuses() {
  return (
    <section className="py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <FoundingMemberBadge size="lg" className="mb-4 mx-auto" />
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
            Join the Founding Members
          </h2>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-foreground/80 mb-2">
            Lock In Exclusive Pricing Today
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            FocusOS officially launched February 1, 2026. As a founding member, you get exclusive benefits that will never be available again.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {bonusCards.map((card) => (
            <Card
              key={card.title}
              className={`bg-card/80 backdrop-blur-sm transition-colors ${card.borderColor}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${card.iconBg} flex items-center justify-center shrink-0`}>
                    <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                  </div>
                  <CardTitle className="text-base font-bold">{card.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className={`mt-1.5 h-1.5 w-1.5 rounded-full ${card.dotColor} shrink-0`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground font-medium">
            Only 25 Founding Member spots available at this exclusive pricing.
          </p>
          <p className="text-sm font-semibold text-foreground">
            Ready to get started? Take the SCALE Snapshot and select 'Founding Member' when you sign up.
          </p>
        </div>
      </div>
    </section>
  );
}
