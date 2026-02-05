import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Gift,
  Users,
  Copy,
  Share2,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Star,
  ArrowRight,
  Mail,
} from "lucide-react";

const tiers = [
  { referrals: 1, reward: "$25 account credit", badge: "Bronze Referrer" },
  { referrals: 3, reward: "$100 account credit", badge: "Silver Referrer" },
  { referrals: 5, reward: "1 month free", badge: "Gold Referrer" },
  { referrals: 10, reward: "3 months free + swag box", badge: "Platinum Referrer" },
];

export default function ReferralProgramPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const referralCode = user?.id?.substring(0, 8).toUpperCase() || "FOCUSOS";
  const referralLink = `https://focusdrivencompliance.lovable.app/?ref=${referralCode}`;

  // Demo stats
  const stats = { sent: 4, converted: 1, pending: 2, earned: 25 };

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied!");
  };

  const sendInvite = () => {
    if (!email.trim() || !email.includes("@")) return toast.error("Enter a valid email");
    toast.success(`Referral invite sent to ${email}!`);
    setEmail("");
  };

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg">
              <Gift className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Referral Program</h1>
              <p className="text-sm text-muted-foreground">Earn rewards by referring fellow providers</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">{stats.sent}</p><p className="text-xs text-muted-foreground">Invites Sent</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-emerald-500">{stats.converted}</p><p className="text-xs text-muted-foreground">Converted</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-amber-500">{stats.pending}</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">${stats.earned}</p><p className="text-xs text-muted-foreground">Earned</p></CardContent></Card>
          </div>

          {/* Share Section */}
          <Card className="border-0 shadow-lg mb-6 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader>
              <CardTitle className="text-lg">Share Your Referral Link</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input value={referralLink} readOnly className="font-mono text-xs" />
                <Button onClick={copyLink} variant="outline" className="gap-1.5 flex-shrink-0">
                  <Copy className="h-4 w-4" /> Copy
                </Button>
              </div>
              <div className="flex gap-2">
                <Input placeholder="colleague@agency.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Button onClick={sendInvite} className="gap-1.5 flex-shrink-0">
                  <Mail className="h-4 w-4" /> Send Invite
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Your referral code: <strong className="font-mono">{referralCode}</strong></p>
            </CardContent>
          </Card>

          {/* Reward Tiers */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Star className="h-5 w-5 text-amber-500" /> Reward Tiers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tiers.map((tier) => (
                  <div key={tier.referrals} className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${stats.converted >= tier.referrals ? "bg-emerald-500/10 border-emerald-500/30" : "bg-muted/30 border-border/50"}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${stats.converted >= tier.referrals ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"}`}>
                      {tier.referrals}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{tier.reward}</p>
                      <p className="text-xs text-muted-foreground">{tier.referrals} successful referral{tier.referrals > 1 ? "s" : ""}</p>
                    </div>
                    <Badge variant={stats.converted >= tier.referrals ? "default" : "outline"} className="text-[10px]">
                      {stats.converted >= tier.referrals ? "✓ Unlocked" : tier.badge}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
