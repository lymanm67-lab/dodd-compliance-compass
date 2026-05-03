import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, ListChecks, Lightbulb, FileText, RefreshCw, ArrowRight, Compass, Target } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrafficLight } from "@/components/TrafficLight";
import { logCTAClick } from "@/lib/ctaTracking";
import {
  domains,
  getQuestionsByDomain,
  getRecommendation,
  getChecklistByStatus,
  getAdvisorCTA,
  getBlueprintLink,
  getPlainRecommendation,
  type ComplianceDomain,
  type TrafficLight as TrafficLightType,
} from "@/complianceContent";
import { demoSnapshotResults } from "@/contexts/DemoContext";
import { supabase } from "@/integrations/supabase/client";
import { SEOHead } from "@/components/SEOHead";
import { cn } from "@/lib/utils";

type StatusMap = Record<string, TrafficLightType>;

const statusOrder: Record<TrafficLightType, number> = { red: 0, yellow: 1, green: 2 };

// Compute the overall traffic-light status for a domain from raw answers.
// Falls back to the precomputed status if no answers were stored.
function deriveDomainStatus(
  domain: ComplianceDomain,
  answers: StatusMap | undefined,
  fallback: TrafficLightType | undefined,
): TrafficLightType {
  if (!answers) return fallback ?? "yellow";
  const qs = getQuestionsByDomain(domain.id);
  const values = qs
    .map((q) => answers[q.id])
    .filter((v): v is TrafficLightType => v === "green" || v === "yellow" || v === "red");
  if (values.length === 0) return fallback ?? "yellow";
  // Worst-of policy: any red => red; else any yellow => yellow; else green
  if (values.includes("red")) return "red";
  if (values.includes("yellow")) return "yellow";
  return "green";
}

function computeOverall(statusMap: StatusMap): { score: number; label: string; tone: TrafficLightType } {
  const values = Object.values(statusMap);
  if (values.length === 0) return { score: 0, label: "No data", tone: "yellow" };
  const total = values.reduce((sum, v) => sum + (v === "green" ? 3 : v === "yellow" ? 2 : 1), 0);
  const max = values.length * 3;
  const pct = Math.round((total / max) * 100);
  const tone: TrafficLightType = pct >= 80 ? "green" : pct >= 55 ? "yellow" : "red";
  const label = tone === "green" ? "On Track" : tone === "yellow" ? "Needs Attention" : "At Risk";
  return { score: pct, label, tone };
}

export default function ComplianceDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [statusMap, setStatusMap] = useState<StatusMap>({});
  const [answersMap, setAnswersMap] = useState<StatusMap | undefined>(undefined);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [usingDemo, setUsingDemo] = useState(false);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);

  const loadResults = async () => {
    setLoading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth?.user?.id;

      if (!userId) {
        // Unauthenticated → demo
        setStatusMap(demoSnapshotResults as StatusMap);
        setAnswersMap(undefined);
        setUsingDemo(true);
        setSnapshotDate(null);
        return;
      }

      // Fetch most recent assessment_results row per domain for this user
      const { data, error } = await supabase
        .from("assessment_results")
        .select("domain_id, status, answers, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        setStatusMap(demoSnapshotResults as StatusMap);
        setAnswersMap(undefined);
        setUsingDemo(true);
        setSnapshotDate(null);
        return;
      }

      const latestByDomain: StatusMap = {};
      const mergedAnswers: StatusMap = {};
      let newest: string | null = null;

      for (const row of data) {
        if (!latestByDomain[row.domain_id]) {
          latestByDomain[row.domain_id] = (row.status as TrafficLightType) ?? "yellow";
          if (row.answers && typeof row.answers === "object") {
            for (const [k, v] of Object.entries(row.answers as Record<string, unknown>)) {
              if (typeof v === "string" && (v === "green" || v === "yellow" || v === "red")) {
                mergedAnswers[k] = v;
              }
            }
          }
          if (!newest || (row.created_at && row.created_at > newest)) {
            newest = row.created_at as string;
          }
        }
      }

      setStatusMap(latestByDomain);
      setAnswersMap(Object.keys(mergedAnswers).length > 0 ? mergedAnswers : undefined);
      setUsingDemo(false);
      setSnapshotDate(newest);
    } catch (e) {
      console.error("Failed to load compliance dashboard data", e);
      setStatusMap(demoSnapshotResults as StatusMap);
      setAnswersMap(undefined);
      setUsingDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  const domainStatuses = useMemo(() => {
    const map: StatusMap = {};
    for (const d of domains) {
      map[d.id] = deriveDomainStatus(d, answersMap, statusMap[d.id]);
    }
    return map;
  }, [statusMap, answersMap]);

  const overall = useMemo(() => computeOverall(domainStatuses), [domainStatuses]);

  const sortedDomains = useMemo(
    () =>
      [...domains].sort(
        (a, b) => statusOrder[domainStatuses[a.id] ?? "yellow"] - statusOrder[domainStatuses[b.id] ?? "yellow"],
      ),
    [domainStatuses],
  );

  const toggle = (id: string) => setExpanded((s) => ({ ...s, [id]: !s[id] }));

  return (
    <>
      <SEOHead
        title="Compliance Dashboard – Traffic-Light Domain View"
        description="At-a-glance traffic-light status for each compliance domain with expandable recommendations and checklists."
      />

      <div className="container max-w-5xl mx-auto py-6 px-4 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Compliance Dashboard</h1>
            <p className="text-sm text-foreground mt-1">
              Traffic-light status for each domain. Click a card to expand details.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {usingDemo && (
              <Badge variant="outline" className="text-xs">
                Demo data
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={loadResults} disabled={loading}>
              <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </motion.div>

        {/* Overall summary */}
        <Card>
          <CardContent className="py-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <TrafficLight status={overall.tone} size="lg" animated />
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Overall</div>
                <div className="text-lg font-semibold">{overall.label}</div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-xs text-muted-foreground">Composite score</span>
                <span className="text-sm font-semibold">{overall.score}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    overall.tone === "green" && "bg-traffic-green",
                    overall.tone === "yellow" && "bg-traffic-yellow",
                    overall.tone === "red" && "bg-traffic-red",
                  )}
                  style={{ width: `${overall.score}%` }}
                />
              </div>
              {snapshotDate && (
                <div className="text-xs text-muted-foreground mt-2">
                  Last assessed {new Date(snapshotDate).toLocaleDateString()}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* CTA: 5 Persona Types Architecture Assessment */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="py-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">5 Persona Types Architecture Assessment</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Discover your agency's compliance architecture in 2 minutes
                  </p>
                </div>
              </div>
              <div className="sm:ml-auto flex gap-2">
                <Button
                  asChild
                  size="sm"
                  onClick={() => logCTAClick('persona-assessment-cta', { source: 'compliance-dashboard', placement: 'top' })}
                >
                  <Link to="/snapshot?source=persona-cta">
                    Start Assessment
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Domain cards */}
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sortedDomains.map((domain, idx) => {
              const status = domainStatuses[domain.id];
              const isOpen = !!expanded[domain.id];
              const recommendation = getRecommendation(domain.id, status);
              const advisor = getAdvisorCTA(domain.id, status);
              const blueprintLink = getBlueprintLink(domain.id, status);
              const plain = getPlainRecommendation(domain.id, status);
              const advisorHref = advisor
                ? `${advisor.path}?service=${encodeURIComponent(advisor.service ?? domain.id)}&domain=${encodeURIComponent(domain.id)}&status=${status}`
                : null;
              const checklist = getChecklistByStatus(domain.id, status);
              const questions = getQuestionsByDomain(domain.id);
              const answeredCount = answersMap
                ? questions.filter((q) => answersMap[q.id]).length
                : 0;

              return (
                <motion.div
                  key={domain.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Card className="overflow-hidden">
                    {/* Status accent bar */}
                    <div
                      className={cn(
                        "h-1 w-full",
                        status === "green" && "bg-traffic-green",
                        status === "yellow" && "bg-traffic-yellow",
                        status === "red" && "bg-traffic-red",
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => toggle(domain.id)}
                      className="w-full text-left"
                      aria-expanded={isOpen}
                      aria-controls={`domain-panel-${domain.id}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <TrafficLight status={status} size="md" animated />
                            <div className="min-w-0">
                              <CardTitle className="text-base sm:text-lg truncate">
                                {domain.title}
                              </CardTitle>
                              <span className="text-[11px] font-semibold text-accent uppercase tracking-wider">
                                {domain.scaleKey}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs",
                                status === "green" && "border-traffic-green/40 text-traffic-green",
                                status === "yellow" && "border-traffic-yellow/40 text-traffic-yellow",
                                status === "red" && "border-traffic-red/40 text-traffic-red",
                              )}
                            >
                              {status === "green" ? "On Track" : status === "yellow" ? "Needs Attention" : "At Risk"}
                            </Badge>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                        <CardDescription className="mt-2">{domain.description}</CardDescription>
                      </CardHeader>
                    </button>

                    {isOpen && (
                      <CardContent id={`domain-panel-${domain.id}`} className="pt-0 space-y-4">
                        {/* Plain-language recommendation */}
                        {(plain || recommendation) && (
                          <div
                            className={cn(
                              "p-4 rounded-lg border-l-4 space-y-3",
                              status === "green" && "bg-traffic-green/10 border-traffic-green",
                              status === "yellow" && "bg-traffic-yellow/10 border-traffic-yellow",
                              status === "red" && "bg-traffic-red/10 border-traffic-red",
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <Lightbulb className="w-4 h-4" />
                              <h4 className="text-sm font-semibold">What this means</h4>
                            </div>
                            <p className="text-sm leading-relaxed">
                              {plain?.summary ?? recommendation}
                            </p>

                            {plain && plain.nextSteps.length > 0 && (
                              <div>
                                <h5 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                                  Do this next
                                </h5>
                                <ul className="space-y-1.5">
                                  {plain.nextSteps.map((step, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm">
                                      <span className="mt-0.5 text-muted-foreground">{i + 1}.</span>
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {plain && plain.services.length > 0 && (
                              <div>
                                <h5 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                                  Tools that help
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                  {plain.services.map((svc) => (
                                    <Button
                                      key={svc.path + svc.label}
                                      asChild
                                      size="sm"
                                      variant="secondary"
                                      className="h-auto py-1.5"
                                      title={svc.reason}
                                    >
                                      <Link
                                        to={svc.path}
                                        onClick={() =>
                                          logCTAClick({
                                            cta: `dashboard-service-${domain.id}-${status}`,
                                            page: "/compliance-dashboard",
                                            metadata: { path: svc.path, label: svc.label },
                                          })
                                        }
                                      >
                                        {svc.label}
                                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                      </Link>
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(advisor || blueprintLink) && (
                              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                {advisor && advisorHref && (
                                  <Button
                                    asChild
                                    size="sm"
                                    className={cn(
                                      "justify-center",
                                      status === "red" && "bg-traffic-red hover:bg-traffic-red/90 text-white",
                                      status === "yellow" && "bg-traffic-yellow hover:bg-traffic-yellow/90 text-black",
                                      status === "green" && "bg-traffic-green hover:bg-traffic-green/90 text-white",
                                    )}
                                  >
                                    <Link to={advisorHref}>
                                      {advisor.label}
                                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                    </Link>
                                  </Button>
                                )}
                                <Button asChild size="sm" variant="outline" className="justify-center">
                                  <Link to={blueprintLink}>
                                    <Compass className="mr-1.5 h-3.5 w-3.5" />
                                    SCALE Effect Blueprint
                                  </Link>
                                </Button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Checklist */}
                        {checklist.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <ListChecks className="w-4 h-4 text-muted-foreground" />
                              <h4 className="text-sm font-semibold">
                                Action items ({checklist.length})
                              </h4>
                            </div>
                            <ul className="space-y-2">
                              {checklist.slice(0, 8).map((item) => (
                                <li
                                  key={item.id}
                                  className="flex items-start gap-2 text-sm bg-muted/40 rounded-md p-2.5"
                                >
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-[10px] uppercase shrink-0 mt-0.5",
                                      item.priority === "critical" && "border-traffic-red/40 text-traffic-red",
                                      item.priority === "high" && "border-traffic-yellow/40 text-traffic-yellow",
                                      item.priority === "medium" && "border-muted-foreground/40 text-muted-foreground",
                                    )}
                                  >
                                    {item.priority}
                                  </Badge>
                                  <div className="min-w-0">
                                    <p className="text-foreground">{item.text}</p>
                                    {item.oacReference && (
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {item.oacReference}
                                      </p>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Footer meta */}
                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                          <div className="flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            {answersMap
                              ? `${answeredCount} of ${questions.length} questions answered`
                              : `${questions.length} questions in this domain`}
                          </div>
                          {usingDemo && <span>Demo</span>}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
