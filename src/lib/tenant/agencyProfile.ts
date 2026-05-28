// Generic tenant agency profile.
// Replaces hardcoded Zion's reads with a per-tenant lookup. Existing Zion's
// branding is preserved by returning ZIONS_AGENCY when useIsZionsAgency() matches.
//
// Phase 2 will swap component reads of ZIONS_AGENCY for useAgencyProfile().

export type AgencyProfile = {
  name: string;
  ownerName: string;
  providerNumber: string;
  county: string;
  address: string;
  logoUrl?: string;
  brand: {
    primary: string;  // hex
    accent: string;   // hex
    success: string;  // hex
  };
  individuals?: Array<{ id: string; name: string }>;
};

/** Neutral FocusOS fallback used when a tenant has not customized their profile. */
export const DEFAULT_AGENCY_PROFILE: AgencyProfile = {
  name: "Your Agency",
  ownerName: "",
  providerNumber: "",
  county: "",
  address: "",
  brand: {
    primary: "#1e3a8a",
    accent: "#0ea5e9",
    success: "#16a34a",
  },
  individuals: [],
};
