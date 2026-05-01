import { useEffect, useState, useCallback } from "react";

const KEY_PREFIX = "walkthrough-progress-";

type ProgressMap = Record<string, string[]>; // walkthroughId -> completed step ids

function readAll(): ProgressMap {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + "all");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(map: ProgressMap) {
  try {
    localStorage.setItem(KEY_PREFIX + "all", JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

export function useWalkthroughProgress(walkthroughId?: string) {
  const [map, setMap] = useState<ProgressMap>({});

  useEffect(() => {
    setMap(readAll());
  }, []);

  const markStepComplete = useCallback((wtId: string, stepId: string) => {
    setMap((prev) => {
      const existing = prev[wtId] ?? [];
      if (existing.includes(stepId)) return prev;
      const next = { ...prev, [wtId]: [...existing, stepId] };
      writeAll(next);
      return next;
    });
  }, []);

  const completedSteps = walkthroughId ? map[walkthroughId] ?? [] : [];

  const isStepComplete = useCallback(
    (wtId: string, stepId: string) => (map[wtId] ?? []).includes(stepId),
    [map]
  );

  const percentComplete = useCallback(
    (wtId: string, totalSteps: number) => {
      const done = (map[wtId] ?? []).length;
      return totalSteps === 0 ? 0 : Math.round((done / totalSteps) * 100);
    },
    [map]
  );

  const isComplete = useCallback(
    (wtId: string, totalSteps: number) => (map[wtId] ?? []).length >= totalSteps,
    [map]
  );

  return { completedSteps, markStepComplete, isStepComplete, percentComplete, isComplete };
}
