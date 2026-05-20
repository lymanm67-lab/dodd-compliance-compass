import { useState } from "react";
import { PreviewBanner } from "@/components/common/PreviewBanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAffiliate } from "@/hooks/useAffiliate";
import { useAuth } from "@/hooks/useAuth";
import { SEOHead } from "@/components/SEOHead";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { AffiliateTTSInstructions } from "@/components/affiliate/AffiliateTTSInstructions";
import { DEMO_AFFILIATE_DATA, DEMO_REFERRAL_SCENARIOS } from "@/data/demoAffiliateData";
import {
  Users,
  DollarSign,
  Link2,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  TrendingUp,
  UserPlus,
  CreditCard,
  Gift,
  ArrowRight,
  Shield,
  Zap,
  Clock,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AffiliateDashboardPage() {
  const { user } = useAuth();
  const { data: liveData, loading, enrolling, enroll, getOnboardingLink, getDashboardLink, referralLink } = useAffiliate();
  const { isDemoMode } = useDemo();
  const [copied, setCopied] = useState(false);

  // Use demo data when demo mode is active
  const data = isDemoMode ? DEMO_AFFILIATE_DATA : liveData;
  const demoReferralLink = isDemoMode ? `${window.location.origin}/pricing?ref=FOS-D3M0-KXYZ12` : referralLink;

  const copyLink = () => {
    const link = demoReferralLink;
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user && !isDemoMode) {
    return (
      <>
        <SEOHead title="Affiliate Program — FocusOS" description="Earn 20% recurring commission by referring DD providers to FocusOS." />
        <div className="container mx-auto py-12 px-4 max-w-3xl text-center">
          <DemoModeActivationTip 
            description="sample affiliate referrals, commissions, and payout scenarios"
            className="mb-6"
          />
          <Gift className="h-16 w-16 mx-auto text-primary mb-4" />
          <h1 className="text-3xl font-bold mb-3">FocusOS Affiliate Program</h1>
          <p className="text-muted-foreground mb-6">Sign in to join our affiliate program and start earning.</p>
          <Link to="/">
            <Button size="lg">Sign In</Button>
          </Link>
        </div>
      </>
    );
  }

  if (loading && !isDemoMode) {
    return (
      <div className="container mx-auto py-12 px-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Not enrolled yet — show enrollment CTA (skip in demo mode)
  if (!data?.enrolled && !isDemoMode) {
    return (
      <>
        <SEOHead title="Join the Affiliate Program — FocusOS" description="Earn 20% recurring commission by referring DD providers to FocusOS." />
        <div className="container mx-auto py-8 px-4 max-w-4xl">
          <DemoModeActivationTip 
            description="sample affiliate referrals, commissions, and payout scenarios"
            className="mb-6"
          />

          {/* TTS Audio Guide - always visible */}
          <AffiliateTTSInstructions />

          <div className="text-center mb-10">
            <Gift className="h-14 w-14 mx-auto text-primary mb-4" />
            <h1 className="text-3xl font-bold mb-2">FocusOS Affiliate Program</h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Earn <strong>20% recurring commission</strong> for every DD provider you refer — for up to 12 months.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-10">
            <Card className="text-center">
              <CardContent className="pt-6">
                <Link2 className="h-10 w-10 mx-auto text-primary mb-3" />
                <h3 className="font-semibold mb-1">Share Your Link</h3>
                <p className="text-sm text-foreground">Get a unique referral link to share with colleagues and peers.</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <UserPlus className="h-10 w-10 mx-auto text-primary mb-3" />
                <h3 className="font-semibold mb-1">They Subscribe</h3>
                <p className="text-sm text-foreground">When someone signs up through your link and subscribes to any plan.</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <DollarSign className="h-10 w-10 mx-auto text-primary mb-3" />
                <h3 className="font-semibold mb-1">You Earn</h3>
                <p className="text-sm text-foreground">Receive 20% of their subscription payment every billing cycle for 12 months.</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-3 mb-10">
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              <Shield className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-sm">Automatic Payouts</p>
                <p className="text-xs text-muted-foreground">Commissions paid directly via Stripe — no invoicing needed.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              <Zap className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-sm">$50 Min Payout</p>
                <p className="text-xs text-muted-foreground">Commissions accumulate until they reach the payout threshold.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-sm">12-Month Earnings</p>
                <p className="text-xs text-muted-foreground">Earn on each referral's subscription for a full year.</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Button size="lg" onClick={enroll} disabled={enrolling} className="gap-2">
              {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {enrolling ? "Setting up..." : "Join Affiliate Program"}
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              You'll be redirected to Stripe to set up your payout account.
            </p>
          </div>
        </div>
      </>
    );
  }

  const profile = data?.profile;
  const stats = data?.stats;

  return (
    <>
      <SEOHead title="Affiliate Dashboard — FocusOS" description="Track your referrals, commissions, and payouts." />
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <PreviewBanner
          message="Preview – affiliate payouts are not yet processed. Stripe Connect payout automation is in progress."
          storageKey="affiliate-payouts"
          className="mb-4"
        />
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip 
          description="sample affiliate referrals, commissions, and payout scenarios"
          className="mb-6"
        />

        {/* TTS Instructions (visible in demo mode) */}
        <AffiliateTTSInstructions />

        {/* Demo Data Indicator */}
        {isDemoMode && <DemoDataIndicator className="mb-4" />}

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Gift className="h-6 w-6 text-emerald-500" />
              Affiliate Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your referrals and earnings
            </p>
          </div>
          <Badge variant={profile?.stripe_onboarding_complete ? "default" : "secondary"}>
            {profile?.stripe_onboarding_complete ? "Active" : "Setup Incomplete"}
          </Badge>
        </div>

        {/* Onboarding Banner */}
        {!profile?.stripe_onboarding_complete && !isDemoMode && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">Complete your payout setup</p>
                <p className="text-sm text-foreground">Finish Stripe Connect onboarding to receive commission payouts.</p>
              </div>
              <Button onClick={getOnboardingLink} className="gap-2 shrink-0">
                <ExternalLink className="h-4 w-4" />
                Complete Setup
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Referral Link */}
        <Card className="mb-6 border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-transparent">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-violet-500/15 flex items-center justify-center">
                <Link2 className="h-3.5 w-3.5 text-violet-500" />
              </div>
              Your Referral Link
            </CardTitle>
            <CardDescription>Share this link — anyone who signs up and subscribes earns you commission.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input value={demoReferralLink || ""} readOnly className="font-mono text-sm" />
              <Button variant="outline" onClick={copyLink} className="shrink-0 gap-1.5">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Referral code: <code className="bg-muted px-1.5 py-0.5 rounded">{profile?.referral_code}</code>
            </p>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground">Total Referrals</p>
                <div className="w-8 h-8 rounded-full bg-blue-500/15 flex items-center justify-center">
                  <Users className="h-4 w-4 text-blue-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-1">{stats?.total_referrals || 0}</p>
            </CardContent>
          </Card>
          <Card className="border-teal-500/20 bg-gradient-to-br from-teal-500/5 to-transparent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground">Subscribed</p>
                <div className="w-8 h-8 rounded-full bg-teal-500/15 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-teal-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-1">{stats?.subscribed || 0}</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground">Total Earned</p>
                <div className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-1">${(stats?.total_earned || 0).toFixed(2)}</p>
            </CardContent>
          </Card>
          <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground">Pending Payout</p>
                <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center">
                  <CreditCard className="h-4 w-4 text-amber-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-1">${(stats?.pending_amount || 0).toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Commission Details */}
        <Card className="mb-6 border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/5 to-transparent">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-fuchsia-500/15 flex items-center justify-center">
                <Zap className="h-3.5 w-3.5 text-fuchsia-500" />
              </div>
              Commission Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-foreground">Commission Rate</p>
                <p className="text-lg font-semibold">{((profile?.commission_rate || 0.2) * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-sm text-foreground">Duration</p>
                <p className="text-lg font-semibold">{profile?.commission_duration_months || 12} months</p>
              </div>
              <div>
                <p className="text-sm text-foreground">Min Payout</p>
                <p className="text-lg font-semibold">${(profile?.min_payout_threshold || 50).toFixed(2)}</p>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
              <p className="text-sm text-foreground">Total Paid Out</p>
              <p className="font-semibold">${(stats?.total_paid || 0).toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Demo Referral Scenarios */}
        {isDemoMode && (
          <Card className="mb-6 border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 to-transparent">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-cyan-500/15 flex items-center justify-center">
                <Users className="h-3.5 w-3.5 text-cyan-500" />
              </div>
              Referral Activity
              </CardTitle>
              <CardDescription>Detailed breakdown of your referred providers and earnings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Referral</th>
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Plan</th>
                      <th className="text-right py-2 pr-4 font-medium text-muted-foreground">Monthly</th>
                      <th className="text-right py-2 pr-4 font-medium text-muted-foreground">Months</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Total Earned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_REFERRAL_SCENARIOS.map((ref, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2.5 pr-4 font-medium">{ref.name}</td>
                        <td className="py-2.5 pr-4">
                          <Badge variant={ref.status === "subscribed" ? "default" : "secondary"} className="text-xs">
                            {ref.status === "subscribed" ? "Subscribed" : "Signed Up"}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 text-muted-foreground">{ref.plan}</td>
                        <td className="py-2.5 pr-4 text-right">
                          {ref.monthlyCommission > 0 ? `$${ref.monthlyCommission.toFixed(2)}` : "—"}
                        </td>
                        <td className="py-2.5 pr-4 text-right">{ref.monthsActive || "—"}</td>
                        <td className="py-2.5 text-right font-medium">
                          {ref.totalEarned > 0 ? `$${ref.totalEarned.toFixed(2)}` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stripe Dashboard */}
        {(profile?.stripe_onboarding_complete || isDemoMode) && (
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">Stripe Payout Dashboard</p>
                <p className="text-sm text-foreground">View detailed payout history and manage your bank account.</p>
              </div>
              <Button 
                variant="outline" 
                onClick={isDemoMode ? () => {} : getDashboardLink} 
                className="gap-2"
                disabled={isDemoMode}
              >
                <ExternalLink className="h-4 w-4" />
                Open Dashboard
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
