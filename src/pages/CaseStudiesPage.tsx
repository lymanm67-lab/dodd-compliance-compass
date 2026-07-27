import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Quote, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEOHead, BreadcrumbSchema } from "@/components/SEOHead";
import { useCaseStudies } from "@/hooks/useCaseStudies";
import { InlineLoadingState } from "@/components/InlineLoadingState";

export default function CaseStudiesPage() {
  const { data: studies = [], isLoading } = useCaseStudies();

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title="Provider Case Studies"
        description="How Ohio DODD and HCBS providers use FocusOS to get certified, pass audits and grow. Real agencies, real compliance outcomes."
        keywords="FocusOS case studies, Ohio DODD provider success stories, HCBS compliance results, DD agency audit outcomes"
        url="/case-studies"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Case Studies", url: "/case-studies" },
        ]}
      />

      <section className="bg-slate-900 py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <Badge className="mb-4 bg-emerald-400 text-slate-900 hover:bg-emerald-400">
            Customer proof
          </Badge>
          <h1 className="text-4xl font-display font-bold text-white">Provider case studies</h1>
          <p className="mt-4 text-slate-300">
            How Ohio providers used FocusOS to get certified, get funded and walk into audits
            without losing sleep.
          </p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <InlineLoadingState message="Loading case studies" />
          ) : studies.length === 0 ? (
            <Card className="border-dashed border-slate-300">
              <CardContent className="p-12 text-center">
                <FileText className="h-10 w-10 text-slate-400 mx-auto" />
                <h2 className="mt-4 font-semibold text-slate-900">Case studies coming soon</h2>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  We are publishing our first provider stories. In the meantime, take the free
                  compliance snapshot to see where your agency stands.
                </p>
                <Button asChild className="mt-6">
                  <Link to="/snapshot">
                    Start free snapshot
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {studies.map((study, i) => (
                <motion.div
                  key={study.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="h-full border-slate-200 hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex gap-2 flex-wrap">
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
                      <h2 className="mt-4 font-semibold text-slate-900">{study.headline}</h2>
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
          )}
        </div>
      </section>
    </div>
  );
}
