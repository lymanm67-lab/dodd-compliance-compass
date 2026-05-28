// Zion's Caregivers LLC — pre-filled agency context for the branded module.
export const ZIONS_AGENCY = {
  name: "Zion's Caregivers LLC",
  ownerName: "Devaner Hamler",
  providerNumber: "7720020",
  county: "Summit",
  address: "50 Cotter Ave Apt 211, Akron OH 44305",
  individuals: [
    { id: "john-garretson-ii", name: "John Garretson II" } as { id: string; name: string },
  ],
  // Sample colors for cards
  brand: {
    primary: "#1e3a8a",   // royal blue
    accent: "#0ea5e9",    // sky
    success: "#16a34a",
  },
} as const;

export type ZionsIndividual = (typeof ZIONS_AGENCY.individuals)[number];
