import type { SnapshotPack } from "./types";
import { NMT_SNAPSHOT_PACK } from "./nmtSnapshotPack";

/**
 * Registry of all available snapshot packs, keyed by DODD service code.
 * Add new packs here when you create them.
 */
export const SNAPSHOT_PACKS: Record<string, SnapshotPack> = {
  NMT: NMT_SNAPSHOT_PACK,
  // ADS: ADS_SNAPSHOT_PACK,
  // VOCHAB: VOCHAB_SNAPSHOT_PACK,
  // HOME_HEALTH_RN: HOME_HEALTH_SNAPSHOT_PACK,
};

export function getPackForServiceLine(serviceCode: string): SnapshotPack | null {
  return SNAPSHOT_PACKS[serviceCode] ?? null;
}

export function getAvailablePacks(enabledServiceCodes: string[]): SnapshotPack[] {
  return enabledServiceCodes
    .map((code) => SNAPSHOT_PACKS[code])
    .filter((p): p is SnapshotPack => p !== undefined);
}

export * from "./types";
export * from "./recommendations";
