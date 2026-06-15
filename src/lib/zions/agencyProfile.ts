// Generic agency demo template — pre-filled sample data for any new client.
// Rebranded from the original Zion's Caregivers module so it can be re-skinned
// per tenant. Update the values here (or load them from useAgencyProfile) to
// drop in a new client's name, owner, provider #, and sample individual.
export const ZIONS_AGENCY = {
  name: "Demo Agency LLC",
  ownerName: "Agency Owner",
  providerNumber: "0000000",
  county: "Your",
  address: "123 Main St, Your City OH 00000",
  individuals: [
    { id: "sample-individual-1", name: "Sample Individual" } as { id: string; name: string },
  ],
  // Sample colors for cards
  brand: {
    primary: "#1e3a8a",   // royal blue
    accent: "#0ea5e9",    // sky
    success: "#16a34a",
  },
} as const;

export type ZionsIndividual = (typeof ZIONS_AGENCY.individuals)[number];
