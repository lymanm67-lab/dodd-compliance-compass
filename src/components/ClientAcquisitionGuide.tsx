import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Users, 
  Heart, 
  Megaphone, 
  Calendar, 
  Mail, 
  Share2, 
  Gift, 
  Star,
  HandHeart,
  Building2,
  Phone,
  Globe,
  CheckCircle2,
  Lightbulb,
  Target,
  TrendingUp,
  Sparkles,
  MessageSquare,
  Camera,
  Award
} from "lucide-react";

interface Strategy {
  title: string;
  description: string;
  steps: string[];
  tips: string[];
  cost: "Free" | "Low" | "Medium";
  effort: "Low" | "Medium" | "High";
  timeline: string;
}

const acquisitionStrategies: Strategy[] = [
  {
    title: "County Board Relationships",
    description: "Build strong relationships with SSAs and County Board staff who make referrals",
    steps: [
      "Introduce yourself and your services to your local County Board SSA team",
      "Attend County Board provider meetings and training events",
      "Offer to present about your unique services or specialties",
      "Provide consistent, quality service documentation to build trust",
      "Follow up on any concerns or issues promptly and professionally",
      "Ask satisfied families if they'd be willing to provide testimonials"
    ],
    tips: [
      "SSAs are often asked for provider recommendations by families",
      "Being known as reliable and responsive is more valuable than advertising",
      "Participate in County Board committees when possible"
    ],
    cost: "Free",
    effort: "Medium",
    timeline: "3-6 months to build relationships"
  },
  {
    title: "Family Resource Center Networking",
    description: "Connect with local DD family support organizations and advocacy groups",
    steps: [
      "Identify local DD family support groups and resource centers",
      "Attend family support meetings as a resource (not salesperson)",
      "Offer free educational sessions on topics families care about",
      "Leave business cards and brochures in resource areas",
      "Volunteer for community events and awareness campaigns"
    ],
    tips: [
      "Be helpful first—families talk to each other and refer providers",
      "Partner with family advocates who can vouch for your services",
      "Join Ohio SIBS or other family-focused organizations"
    ],
    cost: "Free",
    effort: "Medium",
    timeline: "2-4 months"
  },
  {
    title: "Provider-to-Provider Referrals",
    description: "Network with other providers who serve different needs or are at capacity",
    steps: [
      "Identify complementary providers (if you do residential, connect with day services, etc.)",
      "Meet with local providers to discuss potential referral relationships",
      "Create a referral tracking system to ensure follow-up",
      "Reciprocate referrals when appropriate",
      "Attend provider association meetings (Ohio Provider Resource Association, etc.)"
    ],
    tips: [
      "Providers at capacity often need to refer new individuals somewhere",
      "Specialized services (behavioral, medical) are especially referrable",
      "Keep a list of trusted providers you can refer to as well"
    ],
    cost: "Free",
    effort: "Low",
    timeline: "1-3 months"
  },
  {
    title: "Social Media Presence",
    description: "Build awareness through Facebook, LinkedIn, and community groups",
    steps: [
      "Create a professional Facebook page for your agency",
      "Join local community groups and DD-focused Facebook groups",
      "Share helpful content about DD services, rights, and resources",
      "Post updates about your services, staff, and community involvement",
      "Respond to inquiries and comments promptly",
      "Use LinkedIn to connect with case managers and professionals"
    ],
    tips: [
      "Don't just promote—share valuable, educational content",
      "Photos and videos of activities (with consent) perform well",
      "Consistency matters more than frequency"
    ],
    cost: "Free",
    effort: "Medium",
    timeline: "Ongoing, results in 2-3 months"
  },
  {
    title: "Open Houses & Tours",
    description: "Invite families and case managers to see your services in action",
    steps: [
      "Plan quarterly or semi-annual open house events",
      "Create invitations for SSAs, families, and other providers",
      "Prepare your facility and staff to make a great impression",
      "Offer light refreshments and informational materials",
      "Have current families share their experiences (if willing)",
      "Follow up with attendees within one week"
    ],
    tips: [
      "Time events to avoid holidays and busy seasons",
      "Showcase what makes your program unique",
      "Take photos (with consent) for future marketing"
    ],
    cost: "Low",
    effort: "High",
    timeline: "Plan 4-6 weeks in advance"
  },
  {
    title: "Community Involvement",
    description: "Become visible through local events, sponsorships, and volunteerism",
    steps: [
      "Sponsor local Special Olympics events or disability awareness days",
      "Participate in community parades and festivals",
      "Partner with local businesses for inclusion initiatives",
      "Volunteer at community events representing your agency",
      "Host community service projects involving your program participants"
    ],
    tips: [
      "Visibility builds trust over time",
      "Local newspaper coverage can be very valuable",
      "Align sponsorships with your mission and values"
    ],
    cost: "Low",
    effort: "Medium",
    timeline: "Ongoing"
  }
];

const retentionStrategies = [
  {
    id: "appreciation",
    title: "Family Appreciation Programs",
    icon: Gift,
    practices: [
      "Send personalized thank-you notes quarterly",
      "Remember birthdays and anniversaries with cards",
      "Host annual family appreciation dinners or events",
      "Create 'Family of the Month' recognition",
      "Provide small holiday gifts or gift cards",
      "Celebrate milestones and achievements with families"
    ]
  },
  {
    id: "communication",
    title: "Proactive Communication",
    icon: MessageSquare,
    practices: [
      "Share weekly or monthly progress updates",
      "Call families before issues escalate—not just after",
      "Create a private Facebook group for families to connect",
      "Send newsletters with program updates and tips",
      "Schedule regular care plan review meetings",
      "Be available and responsive to concerns"
    ]
  },
  {
    id: "quality",
    title: "Consistent Quality Care",
    icon: Star,
    practices: [
      "Minimize staff turnover with good hiring and training",
      "Address concerns immediately and document resolution",
      "Exceed ISP requirements when possible",
      "Invest in ongoing staff development",
      "Regularly collect and act on family feedback",
      "Maintain clean, safe, well-equipped facilities"
    ]
  },
  {
    id: "events",
    title: "Family Engagement Events",
    icon: Calendar,
    practices: [
      "Quarterly family nights or cookouts",
      "Holiday parties and celebrations",
      "Educational workshops on DD topics",
      "Support groups facilitated by your agency",
      "Annual program open house and showcase",
      "Community outings that include families"
    ]
  },
  {
    id: "feedback",
    title: "Satisfaction Surveys",
    icon: CheckCircle2,
    practices: [
      "Conduct anonymous annual satisfaction surveys",
      "Share results and improvement plans with families",
      "Act on feedback visibly and communicate changes",
      "Follow up personally on any concerns raised",
      "Celebrate high satisfaction scores with staff",
      "Benchmark against industry standards"
    ]
  }
];

const newsletterIdeas = [
  "Monthly highlights of individual achievements (with consent)",
  "Staff spotlights and new hire introductions",
  "Upcoming community events and activities",
  "Policy or DODD regulation changes that affect families",
  "Tips for families supporting their loved ones",
  "Photos from recent activities and outings",
  "Volunteer opportunities and ways to get involved",
  "Recognition of family contributions and referrals"
];

export function ClientAcquisitionGuide() {
  const [activeTab, setActiveTab] = useState("find");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Client Acquisition & Retention Guide
          </CardTitle>
          <CardDescription>
            Proven strategies for finding new clients and keeping the ones you have
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="find" className="gap-2">
            <Target className="h-4 w-4" />
            Find Clients
          </TabsTrigger>
          <TabsTrigger value="retain" className="gap-2">
            <Heart className="h-4 w-4" />
            Retain Clients
          </TabsTrigger>
          <TabsTrigger value="marketing" className="gap-2">
            <Megaphone className="h-4 w-4" />
            Marketing
          </TabsTrigger>
        </TabsList>

        {/* Find Clients Tab */}
        <TabsContent value="find" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Client Acquisition Strategies
              </CardTitle>
              <CardDescription>
                Most DD provider clients come through referrals—build relationships, not just advertising
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {acquisitionStrategies.map((strategy, index) => (
                  <Card key={index} className="border bg-muted/30">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-base">{strategy.title}</CardTitle>
                        <div className="flex gap-2">
                          <Badge variant={strategy.cost === "Free" ? "default" : "secondary"} className="text-xs">
                            {strategy.cost}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {strategy.effort} Effort
                          </Badge>
                        </div>
                      </div>
                      <CardDescription>{strategy.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <Accordion type="single" collapsible>
                        <AccordionItem value="details" className="border-0">
                          <AccordionTrigger className="text-sm py-2">View Details</AccordionTrigger>
                          <AccordionContent className="space-y-4">
                            <div>
                              <h5 className="font-medium text-sm mb-2 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                                Action Steps
                              </h5>
                              <ol className="space-y-1 text-sm text-muted-foreground">
                                {strategy.steps.map((step, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{i + 1}</span>
                                    {step}
                                  </li>
                                ))}
                              </ol>
                            </div>
                            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                              <h5 className="font-medium text-sm mb-2 flex items-center gap-2">
                                <Lightbulb className="h-4 w-4 text-primary" />
                                Pro Tips
                              </h5>
                              <ul className="space-y-1 text-sm text-muted-foreground">
                                {strategy.tips.map((tip, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="text-primary">→</span> {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <strong>Timeline:</strong> {strategy.timeline}
                            </p>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Insight */}
          <Card className="bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center shrink-0">
                  <Sparkles className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                </div>
                <div>
                  <h4 className="font-semibold mb-2">The #1 Way to Get Clients</h4>
                  <p className="text-muted-foreground">
                    In DD services, <strong>reputation is everything</strong>. SSAs and families talk. 
                    Provide excellent, reliable service to your current clients, and referrals will follow naturally. 
                    One happy family can lead to 3-5 referrals over time.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Retain Clients Tab */}
        <TabsContent value="retain" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <HandHeart className="h-5 w-5 text-primary" />
                Client Retention Best Practices
              </CardTitle>
              <CardDescription>
                It costs 5x more to acquire a new client than to keep an existing one
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {retentionStrategies.map((strategy) => {
                  const Icon = strategy.icon;
                  return (
                    <Card key={strategy.id} className="border bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Icon className="h-5 w-5 text-primary" />
                          {strategy.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <ul className="space-y-2">
                          {strategy.practices.map((practice, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                              {practice}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Newsletter Ideas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Newsletter Content Ideas
              </CardTitle>
              <CardDescription>
                Regular newsletters keep families connected and engaged
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                {newsletterIdeas.map((idea, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span className="text-sm">{idea}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Marketing Tab */}
        <TabsContent value="marketing" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Share2 className="h-5 w-5 text-primary" />
                Marketing Channels for DD Providers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Globe className="h-5 w-5 text-primary" />
                    Website Essentials
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Professional, mobile-friendly design</li>
                    <li>• Clear description of services offered</li>
                    <li>• Easy contact information and inquiry form</li>
                    <li>• Staff bios with photos</li>
                    <li>• Testimonials from families (with consent)</li>
                    <li>• Information about your certifications</li>
                    <li>• Service area and availability</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Share2 className="h-5 w-5 text-primary" />
                    Social Media Strategy
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Facebook: Best for reaching families locally</li>
                    <li>• LinkedIn: Connect with case managers, professionals</li>
                    <li>• Instagram: Show daily activities and achievements</li>
                    <li>• Post 2-3 times per week consistently</li>
                    <li>• Mix educational content with program highlights</li>
                    <li>• Always get consent before posting photos</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Camera className="h-5 w-5 text-primary" />
                    Content Ideas
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Day-in-the-life photos and videos</li>
                    <li>• Staff training and development stories</li>
                    <li>• Community outing highlights</li>
                    <li>• Milestone celebrations</li>
                    <li>• Behind-the-scenes of your program</li>
                    <li>• Family testimonial videos</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Award className="h-5 w-5 text-primary" />
                    Credibility Builders
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Display certifications prominently</li>
                    <li>• Highlight staff credentials and experience</li>
                    <li>• Share success stories (with consent)</li>
                    <li>• Get Google reviews from families</li>
                    <li>• Join and display association memberships</li>
                    <li>• Pursue quality awards or recognitions</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Important Note */}
          <Card className="bg-amber-500/5 border-amber-500/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Lightbulb className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Marketing in DD is Different</h4>
                  <p className="text-muted-foreground">
                    Traditional advertising (billboards, radio, etc.) rarely works for DD services. 
                    Families choose providers based on <strong>trust, reputation, and referrals</strong>. 
                    Focus your energy on building relationships with SSAs, delivering excellent service, 
                    and making it easy for happy families to refer you.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
