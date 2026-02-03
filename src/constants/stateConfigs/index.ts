// Multi-State Configuration System
// Centralized state-specific regulatory and feature configurations

export type StateStatus = "active" | "coming_soon" | "planned" | "researching";

export interface StateConfig {
  code: string;
  name: string;
  status: StateStatus;
  launchDate?: string;
  waitlistCount?: number;
  regulatoryBody: string;
  regulatoryAcronym: string;
  adminCodePrefix: string;
  adminCodeName: string;
  medicaidAgency: string;
  features?: string[];
  similarityToOhio?: number; // Percentage similarity in requirements
  notes?: string;
}

// Import individual state configs
import { ohioConfig } from "./ohio";
import { indianaConfig } from "./indiana";
import { pennsylvaniaConfig } from "./pennsylvania";
import { michiganConfig } from "./michigan";
import { kentuckyConfig } from "./kentucky";
import { westVirginiaConfig } from "./westVirginia";

export const STATE_CONFIGS: Record<string, StateConfig> = {
  OH: ohioConfig,
  IN: indianaConfig,
  PA: pennsylvaniaConfig,
  MI: michiganConfig,
  KY: kentuckyConfig,
  WV: westVirginiaConfig,
};

export const STATES_LIST: StateConfig[] = Object.values(STATE_CONFIGS);

export const getActiveStates = () => STATES_LIST.filter(s => s.status === "active");
export const getComingSoonStates = () => STATES_LIST.filter(s => s.status === "coming_soon");
export const getPlannedStates = () => STATES_LIST.filter(s => s.status === "planned" || s.status === "researching");

export { ohioConfig, indianaConfig, pennsylvaniaConfig, michiganConfig, kentuckyConfig, westVirginiaConfig };
