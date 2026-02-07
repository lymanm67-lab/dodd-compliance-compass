import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Copy, 
  Check,
  Facebook,
  Linkedin,
  Search,
  Target,
  Megaphone
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface AdCopy {
  platform: "google" | "facebook" | "linkedin";
  headline: string;
  description: string;
  callToAction: string;
  targetingNotes?: string;
  link: string;
  utmParams: string;
}

const AD_COPY_VARIANTS: AdCopy[] = [
  // Google Ads
  {
    platform: "google",
    headline: "Free DODD Compliance Check | 5 Minutes",
    description: "See where your Ohio agency stands across 5 key compliance areas. No signup required. Get instant actionable results.",
    callToAction: "Get Free Score",
    targetingNotes: "Target: Ohio, DODD provider, compliance officer, disability services",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=google&utm_medium=cpc&utm_campaign=dodd_agencies",
  },
  {
    platform: "google",
    headline: "Ohio DODD Audit Ready? Check Now",
    description: "Join 500+ Ohio agencies who pass surveys. Free compliance snapshot identifies gaps before surveyors do.",
    callToAction: "Start Free Check",
    targetingNotes: "Target: Keywords - DODD compliance, Ohio provider audit, DODD survey prep",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=google&utm_medium=cpc&utm_campaign=audit_prep",
  },
  {
    platform: "google",
    headline: "Stop Compliance Chaos | Free Tool",
    description: "Track training, certifications & documents in one place. Built specifically for Ohio DODD & HCBS providers.",
    callToAction: "Try Free",
    targetingNotes: "Target: Keywords - compliance management, provider training tracker",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=google&utm_medium=cpc&utm_campaign=compliance_tool",
  },
  // Facebook Ads
  {
    platform: "facebook",
    headline: "Is Your Agency Audit-Ready? Find Out in 5 Minutes",
    description: "👉 Free Compliance Snapshot for Ohio DODD & HCBS Providers\n\n✅ Score across 5 key areas\n✅ Personalized action items\n✅ No signup required\n\nJoin 500+ agencies who stopped guessing about compliance. Get your free score now!",
    callToAction: "Get Free Score",
    targetingNotes: "Audience: Ohio location, interests in disability services, healthcare administration, or nonprofit management",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=facebook&utm_medium=paid&utm_campaign=compliance2025",
  },
  {
    platform: "facebook",
    headline: "Your Next Survey Could Be Tomorrow 😰",
    description: "Don't let compliance gaps catch you off guard.\n\nOur free 5-minute assessment shows you:\n🔍 Where you're at risk\n📋 Exactly what to fix\n⏰ How to prioritize\n\nBuilt by Ohio compliance experts for DODD providers.",
    callToAction: "Check My Status",
    targetingNotes: "Audience: Small business owners in Ohio, disability services sector, healthcare compliance",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=facebook&utm_medium=paid&utm_campaign=survey_urgency",
  },
  {
    platform: "facebook",
    headline: "The Compliance Tool Built FOR Ohio Agencies",
    description: "🏆 Trusted by 500+ Ohio DODD & HCBS providers\n\nWe're not another generic compliance tool.\n\n✓ OAC rule references built-in\n✓ DODD-specific templates\n✓ Real-time regulation updates\n\nStart with our FREE compliance snapshot →",
    callToAction: "Get Started Free",
    targetingNotes: "Audience: Agency owners/directors, compliance managers, Ohio geography",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=facebook&utm_medium=paid&utm_campaign=ohio_specific",
  },
  // LinkedIn Ads
  {
    platform: "linkedin",
    headline: "Free Compliance Assessment for Ohio DD Providers",
    description: "Compliance officers: Get a clear picture of your agency's readiness in 5 minutes. Our free SCALE Snapshot evaluates Documentation, Training, Staffing, Quality, and Leadership. No signup required.",
    callToAction: "Take Free Assessment",
    targetingNotes: "Target: Job titles - Compliance Officer, Program Director, Executive Director at DD agencies in Ohio",
    link: "https://dodd-compliance-compass.lovable.app/ad-lander",
    utmParams: "?utm_source=linkedin&utm_medium=social&utm_campaign=agency_owners",
  },
  {
    platform: "linkedin",
    headline: "Stop Reacting to Compliance Issues. Start Preventing Them.",
    description: "The Compliance Operating System for Ohio DODD & HCBS providers. Track certifications, manage documentation, prepare for site visits — all in one platform built by industry experts.",
    callToAction: "Learn More",
    targetingNotes: "Target: Healthcare compliance professionals, nonprofit administrators in Ohio",
    link: "https://dodd-compliance-compass.lovable.app/",
    utmParams: "?utm_source=linkedin&utm_medium=social&utm_campaign=professionals",
  },
];

const PLATFORM_INFO = {
  google: {
    icon: Search,
    label: "Google Ads",
    color: "from-blue-500/20 to-green-500/20",
    iconColor: "text-blue-400",
  },
  facebook: {
    icon: Facebook,
    label: "Facebook/Meta Ads",
    color: "from-blue-600/20 to-indigo-500/20",
    iconColor: "text-blue-500",
  },
  linkedin: {
    icon: Linkedin,
    label: "LinkedIn Ads",
    color: "from-sky-500/20 to-blue-600/20",
    iconColor: "text-sky-500",
  },
};

export default function AdCopyGenerator() {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getFullLink = (ad: AdCopy) => `${ad.link}${ad.utmParams}`;

  const formatForCopy = (ad: AdCopy) => {
    return `HEADLINE: ${ad.headline}

DESCRIPTION:
${ad.description}

CTA: ${ad.callToAction}

LINK: ${getFullLink(ad)}

TARGETING: ${ad.targetingNotes}`;
  };

  const renderAdCard = (ad: AdCopy, index: number) => {
    const platform = PLATFORM_INFO[ad.platform];
    const Icon = platform.icon;
    const globalIndex = AD_COPY_VARIANTS.indexOf(ad);

    return (
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className={`bg-gradient-to-br ${platform.color} border-border/50 h-full`}>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs">
                <Icon className={`w-3 h-3 mr-1 ${platform.iconColor}`} />
                {platform.label}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => copyToClipboard(formatForCopy(ad), globalIndex)}
              >
                {copiedIndex === globalIndex ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2 text-lg leading-tight">
                {ad.headline}
              </h4>
              <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                {ad.description}
              </p>
            </div>

            <div className="pt-2 border-t border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-accent/20 text-accent text-xs">
                  CTA: {ad.callToAction}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                <Target className="w-3 h-3 inline mr-1" />
                {ad.targetingNotes}
              </p>
            </div>

            <div className="pt-2">
              <p className="text-xs font-mono bg-muted/50 p-2 rounded break-all">
                {getFullLink(ad)}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const googleAds = AD_COPY_VARIANTS.filter(ad => ad.platform === "google");
  const facebookAds = AD_COPY_VARIANTS.filter(ad => ad.platform === "facebook");
  const linkedinAds = AD_COPY_VARIANTS.filter(ad => ad.platform === "linkedin");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" />
            Ad Copy Library
          </h3>
          <p className="text-sm text-muted-foreground">
            Ready-to-use ad copy with UTM tracking for all major platforms
          </p>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="all">All Platforms</TabsTrigger>
          <TabsTrigger value="google" className="gap-2">
            <Search className="w-4 h-4" />
            Google
          </TabsTrigger>
          <TabsTrigger value="facebook" className="gap-2">
            <Facebook className="w-4 h-4" />
            Facebook
          </TabsTrigger>
          <TabsTrigger value="linkedin" className="gap-2">
            <Linkedin className="w-4 h-4" />
            LinkedIn
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AD_COPY_VARIANTS.map((ad, idx) => renderAdCard(ad, idx))}
          </div>
        </TabsContent>

        <TabsContent value="google">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {googleAds.map((ad, idx) => renderAdCard(ad, idx))}
          </div>
        </TabsContent>

        <TabsContent value="facebook">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {facebookAds.map((ad, idx) => renderAdCard(ad, idx))}
          </div>
        </TabsContent>

        <TabsContent value="linkedin">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {linkedinAds.map((ad, idx) => renderAdCard(ad, idx))}
          </div>
        </TabsContent>
      </Tabs>

      {/* UTM Quick Reference */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">UTM Parameter Reference</CardTitle>
          <CardDescription>Quick copy UTM strings for custom campaigns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-3">
            {[
              { label: "Google CPC", utm: "?utm_source=google&utm_medium=cpc&utm_campaign=dodd_agencies" },
              { label: "Facebook Paid", utm: "?utm_source=facebook&utm_medium=paid&utm_campaign=compliance2025" },
              { label: "LinkedIn Social", utm: "?utm_source=linkedin&utm_medium=social&utm_campaign=agency_owners" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded border">
                <span className="text-sm font-medium flex-1">{item.label}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => copyToClipboard(item.utm, 100 + idx)}
                >
                  {copiedIndex === 100 + idx ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
