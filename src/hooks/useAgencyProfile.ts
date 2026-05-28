import { useMemo } from "react";
import { useIsZionsAgency } from "@/lib/zions/useIsZionsAgency";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { DEFAULT_AGENCY_PROFILE, type AgencyProfile } from "@/lib/tenant/agencyProfile";

/**
 * Returns the current tenant's agency profile.
 *
 * Today the only customized tenant is Zion's Caregivers (via useIsZionsAgency).
 * Everyone else gets DEFAULT_AGENCY_PROFILE. Future tenants can register their
 * own profile here — this is the single replacement point for the legacy
 * ZIONS_AGENCY constant.
 */
export function useAgencyProfile(): AgencyProfile {
  const isZions = useIsZionsAgency();

  return useMemo<AgencyProfile>(() => {
    if (isZions) {
      return {
        name: ZIONS_AGENCY.name,
        ownerName: ZIONS_AGENCY.ownerName,
        providerNumber: ZIONS_AGENCY.providerNumber,
        county: ZIONS_AGENCY.county,
        address: ZIONS_AGENCY.address,
        brand: { ...ZIONS_AGENCY.brand },
        individuals: [...ZIONS_AGENCY.individuals],
      };
    }
    return DEFAULT_AGENCY_PROFILE;
  }, [isZions]);
}
