import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ArrowRight, Target, Users, Mail, TrendingUp, Calendar, Zap } from "lucide-react";

export function MarketingPlanOverview() {
  const phases = [
    {
      phase: "Phase 1: Awareness",
      duration: "Weeks 1-4",
      status: "active",
      tactics: [
        {
          name: "Paid Ads (Google/Facebook)",
          url: "/ad-lander?utm_source=google&utm_medium=cpc&utm_campaign=dodd_compliance",
          description: "Target Ohio DODD agency owners with compliance pain points",
        },
        {
          name: "LinkedIn Outreach",
          url: "/?utm_source=linkedin&utm_medium=social&utm_campaign=agency_owners",
          description: "Connect with agency owners and program directors",
        },
        {
          name: "Content Marketing",
          description: "SEO blog posts on DODD compliance topics",
        },
      ],
    },
    {
      phase: "Phase 2: Lead Capture",
      duration: "Ongoing",
      status: "active",
      tactics: [
        {
          name: "Free Compliance Snapshot",
          url: "/snapshot?utm_source=organic&utm_medium=lead_magnet",
          description: "5-minute assessment → instant risk report → email capture",
        },
        {
          name: "Email Lead Capture",
          description: "Pop-ups and exit-intent for non-ready visitors",
        },
        {
          name: "Webinar Registration",
          description: "Monthly compliance training webinars",
        },
      ],
    },
    {
      phase: "Phase 3: Nurturing",
      duration: "Automated",
      status: "active",
      tactics: [
        {
          name: "Behavioral Email Sequences",
          description: "Segment-based follow-ups based on engagement",
        },
        {
          name: "Lead Scoring",
          description: "Prioritize hot leads (80+ points) for sales outreach",
        },
        {
          name: "A/B Testing",
          description: "Auto-select winning subject lines and CTAs",
        },
      ],
    },
    {
      phase: "Phase 4: Conversion",
      duration: "Ongoing",
      status: "active",
      tactics: [
        {
          name: "Trial Signup",
          url: "/auth",
          description: "Free trial with guided onboarding",
        },
        {
          name: "Pricing Page",
          url: "/pricing?utm_source=direct",
          description: "5-tier pricing from $49-299/month",
        },
        {
          name: "Consultation Booking",
          description: "High-touch sales for Enterprise tier",
        },
      ],
    },
  ];

  const kpis = [
    { label: "Target: New Leads/Month", value: "500+", icon: Users },
    { label: "Email Open Rate", value: ">25%", icon: Mail },
    { label: "Conversion Rate", value: ">5%", icon: TrendingUp },
    { label: "Customer LTV", value: "$2,000+", icon: Target },
  ];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="pt-6">
              <kpi.icon className="h-5 w-5 text-primary mb-2" />
              <div className="text-2xl font-bold">{kpi.value}</div>
              <div className="text-xs text-muted-foreground">{kpi.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Marketing Funnel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Marketing Funnel Strategy
          </CardTitle>
          <CardDescription>
            Complete marketing plan for DODD Compliance Compass
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {phases.map((phase, idx) => (
              <div key={phase.phase} className="relative">
                {idx < phases.length - 1 && (
                  <div className="absolute left-6 top-14 h-full w-0.5 bg-border" />
                )}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    {phase.status === "active" ? (
                      <CheckCircle className="h-6 w-6 text-primary" />
                    ) : (
                      <span className="text-lg font-bold text-primary">{idx + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{phase.phase}</h4>
                      <Badge variant="secondary">{phase.duration}</Badge>
                    </div>
                    <div className="grid gap-2">
                      {phase.tactics.map((tactic) => (
                        <div 
                          key={tactic.name}
                          className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg"
                        >
                          <ArrowRight className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                          <div>
                            <div className="font-medium text-sm">{tactic.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {tactic.description}
                            </div>
                            {tactic.url && (
                              <code className="text-xs bg-background px-1 py-0.5 rounded mt-1 inline-block">
                                {tactic.url}
                              </code>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* UTM Links Quick Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            UTM Tracking Links
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            <div className="p-3 bg-muted rounded-lg">
              <div className="font-medium text-sm">Google Ads</div>
              <code className="text-xs text-muted-foreground">
                /ad-lander?utm_source=google&utm_medium=cpc&utm_campaign=dodd_compliance
              </code>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <div className="font-medium text-sm">Facebook Ads</div>
              <code className="text-xs text-muted-foreground">
                /ad-lander?utm_source=facebook&utm_medium=paid&utm_campaign=compliance2025
              </code>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <div className="font-medium text-sm">LinkedIn</div>
              <code className="text-xs text-muted-foreground">
                /?utm_source=linkedin&utm_medium=social&utm_campaign=agency_owners
              </code>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <div className="font-medium text-sm">Email Campaigns</div>
              <code className="text-xs text-muted-foreground">
                /snapshot?utm_source=email&utm_medium=nurture&utm_campaign=followup_series
              </code>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Automation Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Automated Tasks Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium">Behavioral Segmentation</div>
                <div className="text-sm text-muted-foreground">Update lead segments & trigger follow-ups</div>
              </div>
              <Badge>Daily 10:00 UTC</Badge>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium">A/B Test Analysis</div>
                <div className="text-sm text-muted-foreground">Check for statistical significance</div>
              </div>
              <Badge>Continuous</Badge>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium">Lead Score Recalculation</div>
                <div className="text-sm text-muted-foreground">Update scores based on new activity</div>
              </div>
              <Badge>On Activity</Badge>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium">Weekly Compliance Digest</div>
                <div className="text-sm text-muted-foreground">Send to all subscribed users</div>
              </div>
              <Badge>Monday 08:00 UTC</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
