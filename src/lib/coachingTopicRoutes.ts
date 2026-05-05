// Maps Coaching "Topics Covered" labels to in-app routes.
// Used by CoachingPortalPage to make topics clickable.
export const COACHING_TOPIC_ROUTES: Record<string, string> = {
  // Session 1
  "Navigating the Command Center": "/command-center",
  "Completing the Agency Setup Wizard": "/welcome",
  "Provider type configuration": "/provider-types",
  "First 30 Days roadmap": "/first-client-roadmap",
  "Sidebar navigation": "/command-center",
  // Session 2
  "DODD audit requirements": "/ohio-dodd-audit-checklist",
  "Site Prep checklist": "/site-prep",
  "Document Vault organization": "/documents",
  "Training Matrix setup": "/training-matrix",
  "Compliance Hub scoring": "/mock-audit",
  // Session 3
  "EVV setup and GPS requirements": "/evv",
  "Billing codes and MCO rates": "/billing",
  "Staff Onboarding workflow": "/staff-onboarding",
  "Paperwork Playbook": "/paperwork-playbook",
  "Expense tracking": "/expenses",
  // Session 4
  "MCO credentialing process": "/mco-credentialing",
  "ODH licensure requirements": "/odh-licensure",
  "ODJFS compliance": "/odjfs-compliance",
  "County Board relationships": "/county-board-portal",
  "NPI and taxonomy codes": "/mco-credentialing",
  // Session 5
  "Client Acquisition module": "/client-acquisition",
  "Outreach Pipeline setup": "/outreach",
  "Referral source mapping": "/referral-management",
  "Elevator pitch development": "/client-acquisition",
  "Networking strategies": "/client-acquisition",
  // Session 6
  "Outreach results review": "/outreach",
  "Pitch refinement": "/client-acquisition",
  "Email campaign best practices": "/email-marketing",
  "Handling objections": "/client-acquisition",
  "Pipeline management": "/outreach",
  // Session 7
  "Service agreement conversion": "/client-acquisition",
  "ISP meeting preparation": "/poc-helper",
  "POC Helper usage": "/poc-helper",
  "Client intake workflow": "/client-acquisition",
  "Service documentation": "/documents",
  // Session 8
  "Service delivery readiness": "/sustaining-agency",
  "Compliance calendar setup": "/calendar",
  "Sustaining Agency tools": "/sustaining-agency",
  "Mock audit preparation": "/mock-audit",
  "90-day growth planning": "/first-client-roadmap",
};

export function getCoachingTopicRoute(topic: string): string | null {
  return COACHING_TOPIC_ROUTES[topic] ?? null;
}
