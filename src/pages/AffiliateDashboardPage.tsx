import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAffiliate } from "@/hooks/useAffiliate";
import { useAuth } from "@/hooks/useAuth";
import { SEOHead } from "@/components/SEOHead";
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
  const { data, loading, enrolling, enroll, getOnboardingLink, getDashboardLink, referralLink } = useAffiliate();
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) {
    return (
      <>
        <SEOHead title="Affiliate Program — FocusOS" description="Earn 20% recurring commission by referring DD providers to FocusOS." />
        <div className="container mx-auto py-12 px-4 max-w-3xl text-center">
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

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Not enrolled yet — show enrollment CTA
  if (!data?.enrolled) {
    return (
      <>
        <SEOHead title="Join the Affiliate Program — FocusOS" description="Earn 20% recurring commission by referring DD providers to FocusOS." />
        <div className="container mx-auto py-8 px-4 max-w-4xl">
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
                <p className="text-sm text-muted-foreground">Get a unique referral link to share with colleagues and peers.</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <UserPlus className="h-10 w-10 mx-auto text-primary mb-3" />
                <h3 className="font-semibold mb-1">They Subscribe</h3>
                <p className="text-sm text-muted-foreground">When someone signs up through your link and subscribes to any plan.</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <DollarSign className="h-10 w-10 mx-auto text-primary mb-3" />
                <h3 className="font-semibold mb-1">You Earn</h3>
                <p className="text-sm text-muted-foreground">Receive 20% of their subscription payment every billing cycle for 12 months.</p>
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

  const { profile, stats } = data;

  return (
    <>
      <SEOHead title="Affiliate Dashboard — FocusOS" description="Track your referrals, commissions, and payouts." />
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Gift className="h-6 w-6 text-primary" />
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
        {!profile?.stripe_onboarding_complete && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">Complete your payout setup</p>
                <p className="text-sm text-muted-foreground">Finish Stripe Connect onboarding to receive commission payouts.</p>
              </div>
              <Button onClick={getOnboardingLink} className="gap-2 shrink-0">
                <ExternalLink className="h-4 w-4" />
                Complete Setup
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Referral Link */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              Your Referral Link
            </CardTitle>
            <CardDescription>Share this link — anyone who signs up and subscribes earns you commission.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input value={referralLink || ""} readOnly className="font-mono text-sm" />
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
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Total Referrals</p>
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold mt-1">{stats?.total_referrals || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Subscribed</p>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold mt-1">{stats?.subscribed || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Total Earned</p>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold mt-1">${(stats?.total_earned || 0).toFixed(2)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Pending Payout</p>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold mt-1">${(stats?.pending_amount || 0).toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Commission Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Commission Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Commission Rate</p>
                <p className="text-lg font-semibold">{((profile?.commission_rate || 0.2) * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">{profile?.commission_duration_months || 12} months</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Min Payout</p>
                <p className="text-lg font-semibold">${(profile?.min_payout_threshold || 50).toFixed(2)}</p>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Paid Out</p>
              <p className="font-semibold">${(stats?.total_paid || 0).toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Stripe Dashboard */}
        {profile?.stripe_onboarding_complete && (
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">Stripe Payout Dashboard</p>
                <p className="text-sm text-muted-foreground">View detailed payout history and manage your bank account.</p>
              </div>
              <Button variant="outline" onClick={getDashboardLink} className="gap-2">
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
