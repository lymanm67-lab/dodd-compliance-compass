// Central map of every checkout price across (tier × bundle × cadence).
// Quarterly = recurring subscription. Annual = one-time payment so Stripe BNPL
// (Affirm / Klarna / Afterpay) is available.

import type { TierKey } from "@/lib/pricing/recommenderLogic";

export type BundleType = "app" | "coaching";
export type Cadence = "quarterly" | "annual";
export type CheckoutMode = "subscription" | "payment";

export interface CheckoutOption {
  priceId: string;
  amount: number; // dollars
  mode: CheckoutMode;
}

type TierBundle = Record<BundleType, Record<Cadence, CheckoutOption>>;

export const CHECKOUT_PRICES: Partial<Record<TierKey, TierBundle>> = {
  starter: {
    app: {
      quarterly: { priceId: "price_1TUu8tKM3bFtsNWNOpl1AJck", amount: 447, mode: "subscription" },
      annual: { priceId: "price_1TYVmHKM3bFtsNWNm1QJQMUB", amount: 1609, mode: "payment" },
    },
    coaching: {
      quarterly: { priceId: "price_1TYVdTKM3bFtsNWN9fqjrG41", amount: 1997, mode: "subscription" },
      annual: { priceId: "price_1TYVmLKM3bFtsNWN92RIZJaX", amount: 7189, mode: "payment" },
    },
  },
  professional: {
    app: {
      quarterly: { priceId: "price_1TYVLXKM3bFtsNWNQGr8HA9q", amount: 1047, mode: "subscription" },
      annual: { priceId: "price_1TYVmIKM3bFtsNWNWvUQjwMa", amount: 3770, mode: "payment" },
    },
    coaching: {
      quarterly: { priceId: "price_1TYVdWKM3bFtsNWNv3hMEruX", amount: 2697, mode: "subscription" },
      annual: { priceId: "price_1TYVmMKM3bFtsNWNlYOCzJo5", amount: 9709, mode: "payment" },
    },
  },
  agency: {
    app: {
      quarterly: { priceId: "price_1TYVLeKM3bFtsNWNgrltHT3G", amount: 1468, mode: "subscription" },
      annual: { priceId: "price_1TYVmJKM3bFtsNWNZrUoEmRj", amount: 5283, mode: "payment" },
    },
    coaching: {
      quarterly: { priceId: "price_1TYVdcKM3bFtsNWNdaeTDNai", amount: 4197, mode: "subscription" },
      annual: { priceId: "price_1TYVmPKM3bFtsNWNncbEMnJw", amount: 15109, mode: "payment" },
    },
  },
  enterprise: {
    app: {
      quarterly: { priceId: "price_1TYVLlKM3bFtsNWNL6wrIs5h", amount: 2517, mode: "subscription" },
      annual: { priceId: "price_1TYVmKKM3bFtsNWNqcBCPkaP".replace("qcBCPkaP", "qcBCPkaP"), amount: 9061, mode: "payment" },
    },
    coaching: {
      quarterly: { priceId: "price_1TYVdhKM3bFtsNWNs0aP2umT", amount: 6250, mode: "subscription" },
      annual: { priceId: "price_1TYVmPKM3bFtsNWNVNqlt7qM", amount: 22500, mode: "payment" },
    },
  },
};

// Fix enterprise app annual id (literal copy from Stripe response)
CHECKOUT_PRICES.enterprise!.app.annual.priceId = "price_1TYVmKKM3bFtsNWNdOUcdeab";

export const TIER_LABELS: Record<TierKey, string> = {
  starter: "Starter",
  growth: "Growth",
  professional: "Professional",
  agency: "Agency",
  enterprise: "Enterprise",
};

export function getCheckoutOption(
  tier: TierKey,
  bundle: BundleType,
  cadence: Cadence,
): CheckoutOption | null {
  return CHECKOUT_PRICES[tier]?.[bundle]?.[cadence] ?? null;
}
