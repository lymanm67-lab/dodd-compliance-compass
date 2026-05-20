import type { ProviderTypeId } from "@/constants/providerTypes";

/**
 * Maps each provider type to the sidebar routes that are relevant to them.
 * Routes NOT listed here are considered "universal" and shown to all provider types.
 * Only routes that need filtering are included — universal routes (Command Center, Help, etc.) 
 * are always shown.
 */

// Routes that ALL provider types see — no filtering needed
export const UNIVERSAL_ROUTES = new Set([
  "/dodd-compliance-training",
  "/command-center",
  "/welcome",
  "/snapshot",
  "/staff-onboarding",
  "/demo-training",
  "/first-30-days",
  "/training-courses",
  "/dd-services",
  "/resources",
  "/start-agency",
  "/provider-types",
  "/leadership",
  "/game-plan",
  "/expenses",
  "/achievements",
  "/dsp-analytics",
  "/card-swap",
  "/calendar",
  "/documents",
  "/teams",
  "/activity-log",
  "/sustaining-agency",
  "/succession-planning",
  "/user-guide",
  "/faq",
  "/roadmap",
  "/notifications",
  "/changelog",
  "/pricing",
  "/profile",
  "/consultant-dashboard",
  "/projects",
  "/email-marketing",
  "/operations/forms",
]);

// Provider-specific route access — only these providers see these routes
const PROVIDER_SPECIFIC_ROUTES: Record<string, ProviderTypeId[]> = {
  // Operations - specialized by provider type
  "/hr-hub": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/evv": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "vocational-hab"],
  "/billing": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "youth-housing", "adult-day", "medical-transport", "money-manager", "vocational-hab"],
  "/certifications": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "youth-housing", "vocational-hab"],
  "/incident-reporting": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "youth-housing", "vocational-hab"],
  "/odh-licensure": ["home-health", "adult-day"],
  "/mco-credentialing": ["group-home", "icf", "agency-nonmed", "home-health", "medical-transport", "adult-day", "vocational-hab"],
  "/odjfs-compliance": ["youth-housing"],
  "/payroll-integrations": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/county-board-portal": ["group-home", "icf", "shared-living", "agency-nonmed", "independent", "vocational-hab"],
  "/client-acquisition": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "youth-housing", "adult-day", "medical-transport", "money-manager", "vocational-hab"],
  
  // Enterprise features
  "/multi-location": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/scheduling": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "youth-housing", "adult-day", "vocational-hab"],
  "/route-optimization": ["group-home", "icf", "agency-nonmed", "home-health", "medical-transport", "vocational-hab"],
  "/referral-management": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/executive-dashboard": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/multi-state": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],
  "/oasis-clinical": ["home-health"],
  "/security-compliance": ["group-home", "icf", "agency-nonmed", "home-health", "youth-housing", "adult-day", "medical-transport", "vocational-hab"],

  // Learn - specialized content
  "/mui-reporting": ["group-home", "icf", "shared-living", "agency-nonmed", "independent", "youth-housing", "vocational-hab"],
  
  // Prepare - specialized
  "/site-prep": ["group-home", "icf", "youth-housing", "adult-day"],
  "/poc-helper": ["group-home", "icf", "shared-living", "agency-nonmed", "independent", "youth-housing", "vocational-hab"],
  
  // Starting - specialized
  "/paperwork-playbook": ["group-home", "icf", "shared-living", "agency-nonmed", "home-health", "independent", "youth-housing", "adult-day", "medical-transport", "money-manager", "vocational-hab"],
  // Consultant Hub is admin-gated in navigation.ts; visible to all provider types

};

/**
 * Check if a route is visible for a given provider type.
 * Returns true if the route is universal OR the provider has access.
 * If no provider type is set, all routes are visible.
 */
export function isRouteVisibleForProvider(
  route: string, 
  providerType: ProviderTypeId | null
): boolean {
  // No provider type selected = show everything
  if (!providerType) return true;
  
  // Strip query params for matching
  const cleanRoute = route.split("?")[0];
  
  // Universal routes are always visible
  if (UNIVERSAL_ROUTES.has(cleanRoute)) return true;
  
  // Check provider-specific routes
  const allowedProviders = PROVIDER_SPECIFIC_ROUTES[cleanRoute];
  if (!allowedProviders) return true; // Route not in mapping = visible to all
  
  return allowedProviders.includes(providerType);
}

/**
 * Get count of filtered vs total routes for a provider type.
 * Useful for showing "X of Y pages relevant to your role" in the wizard.
 */
export function getRouteCountForProvider(providerType: ProviderTypeId): { visible: number; total: number } {
  const allSpecificRoutes = Object.keys(PROVIDER_SPECIFIC_ROUTES);
  const total = UNIVERSAL_ROUTES.size + allSpecificRoutes.length;
  const visibleSpecific = allSpecificRoutes.filter(route => 
    PROVIDER_SPECIFIC_ROUTES[route].includes(providerType)
  ).length;
  
  return {
    visible: UNIVERSAL_ROUTES.size + visibleSpecific,
    total,
  };
}
