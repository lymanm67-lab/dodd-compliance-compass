import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Quote, ArrowRight, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCaseStudies, type CaseStudy } from "@/hooks/useCaseStudies";
import { Helmet } from "react-helmet-async";

const BASE_URL = "https://focusosapp.com";

function ReviewSchema({ items }: { items: CaseStudy[] }) {
  const withQuotes = items.filter((c) => c.quote_text);
  if (withQuotes.length === 0) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Focused Driven Compliance Advisors, LLC",
    url: BASE_URL,
    review: withQuotes.map((c) => ({
      "@type": "Review",
      reviewBody: c.quote_text,
      author: { "@type": "Organization", name: c.agency_name },
      itemReviewed: { "@type": "SoftwareApplication", name: "FocusOS" },
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

interface Props {
  title?: string;
  subtitle?: string;
  limit?: number;
  className?: string;
}

export function CaseStudyProof({
  title = "Providers already running on FocusOS",
  subtitle = "Real Ohio agencies, real audit outcomes.",
  limit = 3,
  className = "",
}: Props) {
  const { data: studies = [], isLoading } = useCaseStudies({ featuredOnly: true, limit });

  if (isLoading || studies.length === 0) return null;

  return (
    <section className={`py-16 px-4 bg-white ${className}`}>
      <ReviewSchema items={studies} />
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-display font-bold text-slate-900 text-center">{title}</h2>
        <p className="mt-3 text-slate-600 text-center">{subtitle}</p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {studies.map((study, i) => (
            <motion.div
              key={study.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="h-full border-slate-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    {study.provider_type && (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                        {study.provider_type}
                      </Badge>
                    )}
                    {study.county && (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                        {study.county}
                      </Badge>
                    )}
                  </div>

                  <h3 className="mt-4 font-semibold text-slate-900">{study.headline}</h3>
                  <p className="text-sm text-slate-500 mt-1">{study.agency_name}</p>

                  {study.result_metrics.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {study.result_metrics.slice(0, 3).map((m) => (
                        <div key={m.label} className="flex items-center gap-2 text-sm">
                          <TrendingUp className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-900">{m.value}</span>
                          <span className="text-slate-600">{m.label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {study.quote_text && (
                    <blockquote className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                      <Quote className="h-4 w-4 text-slate-400 mb-2" />
                      {study.quote_text}
                      {study.quote_author && (
                        <footer className="mt-2 text-xs text-slate-500">
                          — {study.quote_author}
                          {study.quote_title ? `, ${study.quote_title}` : ""}
                        </footer>
                      )}
                    </blockquote>
                  )}

                  <div className="mt-auto pt-4">
                    <Button asChild variant="link" className="px-0 text-emerald-700">
                      <Link to={`/case-studies/${study.slug}`}>
                        Read the full story
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Button asChild variant="outline">
            <Link to="/case-studies">See all case studies</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
