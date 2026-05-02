/**
 * Snapshot Question Pack Framework
 *
 * Each service line (NMT, ADS, VocHab, etc.) gets its own pack file that
 * exports a SnapshotPack. Packs are auto-loaded based on which DODD service
 * lines the user enabled in Service Lines drawer.
 *
 * To add a new pack:
 *   1. Create src/config/snapshotPacks/<service>SnapshotPack.ts
 *   2. Register it in SNAPSHOT_PACKS below
 */

export type SnapshotDomain =
  | "compliance"
  | "safety"
  | "documentation"
  | "staff_readiness"
  | "billing";

export const DOMAIN_LABELS: Record<SnapshotDomain, string> = {
  compliance: "Regulatory Compliance",
  safety: "Safety & Risk",
  documentation: "Documentation",
  staff_readiness: "Staff Readiness",
  billing: "Billing & Revenue",
};

export const DOMAIN_DESCRIPTIONS: Record<SnapshotDomain, string> = {
  compliance: "DODD rules, certifications, licensing, and audit posture.",
  safety: "Vehicle, environmental, and individual safety controls.",
  documentation: "Forms, logs, ISPs, and required record retention.",
  staff_readiness: "Hiring, training, BCI, MVR, and ongoing development.",
  billing: "Billing accuracy, denial prevention, and revenue cycle.",
};

export type AnswerValue = "yes" | "no" | "partial" | "na";

export interface SnapshotQuestion {
  id: string;
  text: string;
  helpText?: string;
  /** Domains this question contributes to, with weights 0..1 each */
  domainWeights: Partial<Record<SnapshotDomain, number>>;
  /** Optional citation / regulatory reference */
  citation?: string;
}

export interface SnapshotPack {
  id: string;
  serviceLine: string;        // matches DODD_SERVICES code (e.g. 'NMT')
  label: string;
  description: string;
  questions: SnapshotQuestion[];
}

/**
 * Convert an answer to a 0..1 score.
 * yes = 1, partial = 0.5, no = 0, na = excluded from scoring.
 */
export function answerToScore(value: AnswerValue): number | null {
  switch (value) {
    case "yes": return 1;
    case "partial": return 0.5;
    case "no": return 0;
    case "na": return null;
  }
}

/**
 * Roll up answers into per-domain scores.
 * Returns Map<domain, { score: 0..1, status: red|amber|green, answered, total }>
 */
export interface DomainRollup {
  domain: SnapshotDomain;
  score: number;
  status: "red" | "amber" | "green";
  questionsAnswered: number;
  questionsTotal: number;
}

export function rollupDomains(
  pack: SnapshotPack,
  answers: Record<string, AnswerValue>,
): DomainRollup[] {
  const buckets: Record<SnapshotDomain, { weighted: number; weight: number; ans: number; total: number }> = {
    compliance: { weighted: 0, weight: 0, ans: 0, total: 0 },
    safety: { weighted: 0, weight: 0, ans: 0, total: 0 },
    documentation: { weighted: 0, weight: 0, ans: 0, total: 0 },
    staff_readiness: { weighted: 0, weight: 0, ans: 0, total: 0 },
    billing: { weighted: 0, weight: 0, ans: 0, total: 0 },
  };

  for (const q of pack.questions) {
    const ans = answers[q.id];
    for (const [domain, weight] of Object.entries(q.domainWeights) as Array<[SnapshotDomain, number]>) {
      buckets[domain].total += 1;
      if (!ans) continue;
      const score = answerToScore(ans);
      if (score === null) continue; // 'na' excluded
      buckets[domain].ans += 1;
      buckets[domain].weighted += score * weight;
      buckets[domain].weight += weight;
    }
  }

  return (Object.keys(buckets) as SnapshotDomain[])
    .filter((d) => buckets[d].total > 0)
    .map((d) => {
      const b = buckets[d];
      const score = b.weight > 0 ? b.weighted / b.weight : 0;
      const status: "red" | "amber" | "green" =
        score >= 0.8 ? "green" : score >= 0.5 ? "amber" : "red";
      return {
        domain: d,
        score,
        status,
        questionsAnswered: b.ans,
        questionsTotal: b.total,
      };
    });
}
