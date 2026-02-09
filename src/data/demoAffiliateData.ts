import type { AffiliateProfile, AffiliateStats, AffiliateData } from "@/hooks/useAffiliate";

export const DEMO_AFFILIATE_PROFILE: AffiliateProfile = {
  referral_code: "FOS-D3M0-KXYZ12",
  stripe_onboarding_complete: true,
  commission_rate: 0.2,
  commission_duration_months: 12,
  min_payout_threshold: 50,
  status: "active",
  created_at: "2025-11-15T10:00:00Z",
};

export const DEMO_AFFILIATE_STATS: AffiliateStats = {
  total_referrals: 14,
  signed_up: 9,
  subscribed: 6,
  total_earned: 712.80,
  total_paid: 475.20,
  pending_amount: 237.60,
};

export const DEMO_AFFILIATE_DATA: AffiliateData = {
  enrolled: true,
  profile: DEMO_AFFILIATE_PROFILE,
  stats: DEMO_AFFILIATE_STATS,
};

export const DEMO_REFERRAL_SCENARIOS = [
  {
    name: "Sarah Mitchell — Group Home Director",
    status: "subscribed",
    plan: "Professional",
    monthlyCommission: 19.80,
    monthsActive: 4,
    totalEarned: 79.20,
  },
  {
    name: "James Carter — ICF Administrator",
    status: "subscribed",
    plan: "Agency",
    monthlyCommission: 29.80,
    monthsActive: 3,
    totalEarned: 89.40,
  },
  {
    name: "Maria Rodriguez — Home Health Owner",
    status: "subscribed",
    plan: "Growth",
    monthlyCommission: 13.80,
    monthsActive: 6,
    totalEarned: 82.80,
  },
  {
    name: "David Nguyen — Adult Day Services",
    status: "subscribed",
    plan: "Professional",
    monthlyCommission: 19.80,
    monthsActive: 2,
    totalEarned: 39.60,
  },
  {
    name: "Linda Thompson — Shared Living Provider",
    status: "subscribed",
    plan: "Growth",
    monthlyCommission: 13.80,
    monthsActive: 5,
    totalEarned: 69.00,
  },
  {
    name: "Robert Wilson — Independent Provider",
    status: "subscribed",
    plan: "Growth",
    monthlyCommission: 13.80,
    monthsActive: 1,
    totalEarned: 13.80,
  },
  {
    name: "Emily Davis — Youth Housing Hub",
    status: "signed_up",
    plan: "—",
    monthlyCommission: 0,
    monthsActive: 0,
    totalEarned: 0,
  },
  {
    name: "Kevin Brown — Medical Transport",
    status: "signed_up",
    plan: "—",
    monthlyCommission: 0,
    monthsActive: 0,
    totalEarned: 0,
  },
  {
    name: "Patricia Lee — Money Manager",
    status: "signed_up",
    plan: "—",
    monthlyCommission: 0,
    monthsActive: 0,
    totalEarned: 0,
  },
];
