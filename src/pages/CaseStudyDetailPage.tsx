import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, Quote, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEOHead, BreadcrumbSchema } from "@/components/SEOHead";
import { useCaseStudy } from "@/hooks/useCaseStudies";
import { InlineLoadingState } from "@/components/AuthLoadingState";

const BASE_URL = "https://focusosapp.com";

export default function CaseStudyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: study, isLoading } = useCaseStudy(slug);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <InlineLoadingState message="Loading case study" />
      </div>
    );
  }

  if (!study) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-slate-900">Case study not found</h1>
          <p className="mt-2 text-slate-600">This story may have been unpublished.</p>
          <Button asChild className="mt-6">
            <Link to="/case-studies">Back to case studies</Link>
          </Button>
        </div>
      </div>
    );
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.headline,
    about: study.agency_name,
    publisher: {
      "@type": "Organization",
      name: "Focused Driven Compliance Advisors, LLC",
      url: BASE_URL,
    },
    ...(study.quote_text
      ? {
          review: {
            "@type": "Review",
            reviewBody: study.quote_text,
            author: { "@type": "Organization", name: study.agency_name },
            itemReviewed: { "@type": "SoftwareApplication", name: "FocusOS" },
          },
        }
      : {}),
  };

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title={study.headline}
        description={
          study.outcome?.slice(0, 155) ??
          `How ${study.agency_name} used FocusOS to improve compliance readiness.`
        }
        keywords={`FocusOS case study, ${study.agency_name}, ${study.provider_type ?? "Ohio provider"}, DODD compliance`}
        url={`/case-studies/${study.slug}`}
        type="article"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Case Studies", url: "/case-studies" },
          { name: study.agency_name, url: `/case-studies/${study.slug}` },
        ]}
      />

      <section className="bg-slate-900 py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <Button asChild variant="link" className="px-0 text-slate-300 hover:text-white">
            <Link to="/case-studies">
              <ArrowLeft className="mr-1 h-4 w-4" />
              All case studies
            </Link>
          </Button>
          <div className="mt-4 flex gap-2 flex-wrap">
            {study.provider_type && (
              <Badge className="bg-emerald-400 text-slate-900 hover:bg-emerald-400">
                {study.provider_type}
              </Badge>
            )}
            {study.county && (
              <Badge variant="secondary" className="bg-slate-700 text-slate-100">
                {study.county}
              </Badge>
            )}
          </div>
          <h1 className="mt-4 text-3xl md:text-4xl font-display font-bold text-white">
            {study.headline}
          </h1>
          <p className="mt-3 text-slate-300">{study.agency_name}</p>
        </div>
      </section>

      {study.result_metrics.length > 0 && (
        <section className="py-10 px-4 bg-slate-50">
          <div className="max-w-3xl mx-auto grid gap-4 sm:grid-cols-3">
            {study.result_metrics.map((m) => (
              <Card key={m.label} className="border-slate-200">
                <CardContent className="p-5 text-center">
                  <TrendingUp className="h-5 w-5 text-emerald-600 mx-auto" />
                  <div className="mt-2 text-2xl font-bold text-slate-900">{m.value}</div>
                  <div className="text-sm text-slate-600">{m.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="py-14 px-4">
        <div className="max-w-3xl mx-auto space-y-10">
          {study.challenge && (
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900">The challenge</h2>
              <p className="mt-3 text-slate-700 whitespace-pre-line">{study.challenge}</p>
            </div>
          )}
          {study.solution && (
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900">What they did</h2>
              <p className="mt-3 text-slate-700 whitespace-pre-line">{study.solution}</p>
            </div>
          )}
          {study.outcome && (
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900">The outcome</h2>
              <p className="mt-3 text-slate-700 whitespace-pre-line">{study.outcome}</p>
            </div>
          )}

          {study.quote_text && (
            <blockquote className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6">
              <Quote className="h-6 w-6 text-emerald-600" />
              <p className="mt-3 text-lg text-slate-800">{study.quote_text}</p>
              {study.quote_author && (
                <footer className="mt-3 text-sm text-slate-600">
                  — {study.quote_author}
                  {study.quote_title ? `, ${study.quote_title}` : ""}
                </footer>
              )}
            </blockquote>
          )}
        </div>
      </section>

      <section className="py-14 px-4 bg-slate-900 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-display font-bold text-white">
            Want results like this?
          </h2>
          <p className="mt-3 text-slate-300">
            The free FocusOS Snapshot scores your compliance readiness in about five minutes.
          </p>
          <Button asChild size="lg" className="mt-6 bg-emerald-400 text-slate-900 hover:bg-emerald-300">
            <Link to="/snapshot">
              Start free snapshot
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
