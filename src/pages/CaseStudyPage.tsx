import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { ReviewSchema } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CaseStudyPDFExport } from "@/components/CaseStudyPDFExport";
import { 
  ArrowLeft, 
  ArrowRight, 
  Quote, 
  Target, 
  Lightbulb, 
  Clock, 
  TrendingUp,
  CheckCircle,
  Star,
  Building2,
  MapPin,
  Users,
  Wrench
} from "lucide-react";
import { motion } from "framer-motion";
import { getCaseStudyById, caseStudies } from "@/data/caseStudies";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function CaseStudyPage() {
  const { id } = useParams<{ id: string }>();
  const caseStudy = id ? getCaseStudyById(id) : undefined;

  if (!caseStudy) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Case Study Not Found</h1>
            <Button asChild>
              <Link to="/about">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to About
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentIndex = caseStudies.findIndex(s => s.id === id);
  const nextStudy = caseStudies[(currentIndex + 1) % caseStudies.length];
  const prevStudy = caseStudies[(currentIndex - 1 + caseStudies.length) % caseStudies.length];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <SEOHead 
        title={`${caseStudy.agency} Case Study`}
        description={`Learn how ${caseStudy.agency} transformed their compliance operations. ${caseStudy.quote}`}
        keywords={`DODD case study, ${caseStudy.agency}, compliance success story, Ohio DD agency`}
        url={`/case-study/${id}`}
      />
      <ReviewSchema 
        itemReviewed="FDC Compliance Hub"
        reviewRating={5}
        author={caseStudy.name}
        reviewBody={caseStudy.testimonialHighlight}
      />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-12 md:py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Link 
                to="/about" 
                className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-6"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Success Stories
              </Link>

              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <Badge variant="secondary" className="mb-4">Case Study</Badge>
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
                    {caseStudy.agency}
                  </h1>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {caseStudy.industry}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {caseStudy.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {caseStudy.agencySize}
                    </span>
                  </div>

                  <blockquote className="border-l-4 border-primary pl-4 italic text-lg text-foreground/80 mb-6">
                    "{caseStudy.quote}"
                  </blockquote>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {caseStudy.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{caseStudy.name}</p>
                      <p className="text-sm text-muted-foreground">{caseStudy.role}</p>
                    </div>
                  </div>

                  {/* PDF Download Button */}
                  <div className="mt-6">
                    <CaseStudyPDFExport caseStudy={caseStudy} />
                  </div>
                </div>

                <Card className="bg-card/50 backdrop-blur border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-accent" />
                      Key Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {caseStudy.keyResults.map((result, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-foreground">{result}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Challenge & Solution */}
        <section className="py-12 md:py-16 bg-background">
          <div className="container px-4">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-2 gap-8"
            >
              <motion.div variants={itemVariants}>
                <Card className="h-full border-destructive/20 bg-destructive/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <Target className="h-5 w-5" />
                      The Challenge
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground leading-relaxed">{caseStudy.challenge}</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="h-full border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Lightbulb className="h-5 w-5" />
                      The Solution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground leading-relaxed">{caseStudy.solution}</p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Before/After Metrics */}
        <section className="py-12 md:py-16 bg-muted/30">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                Before & After Comparison
              </h2>
              <p className="text-muted-foreground">Measurable impact on compliance operations</p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Before */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <h3 className="text-lg font-semibold text-destructive mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                  Before
                </h3>
                <div className="space-y-4">
                  {caseStudy.beforeMetrics.map((metric, index) => (
                    <motion.div key={index} variants={itemVariants}>
                      <Card className="border-destructive/20">
                        <CardContent className="pt-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-medium text-muted-foreground">{metric.label}</span>
                            <span className="text-2xl font-bold text-destructive">{metric.value}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{metric.description}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* After */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <h3 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  After
                </h3>
                <div className="space-y-4">
                  {caseStudy.afterMetrics.map((metric, index) => (
                    <motion.div key={index} variants={itemVariants}>
                      <Card className="border-primary/20 bg-primary/5">
                        <CardContent className="pt-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-medium text-muted-foreground">{metric.label}</span>
                            <div className="text-right">
                              <span className="text-2xl font-bold text-primary">{metric.value}</span>
                              <Badge variant="secondary" className="ml-2 text-xs bg-primary/10 text-primary">
                                {metric.improvement}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">{metric.description}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Implementation Timeline */}
        <section className="py-12 md:py-16 bg-background">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                <Clock className="h-6 w-6 text-accent" />
                Implementation Timeline
              </h2>
              <p className="text-muted-foreground">From assessment to results</p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="max-w-3xl mx-auto"
            >
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border md:-translate-x-1/2" />

                {caseStudy.timeline.map((phase, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className={`relative flex items-center gap-4 mb-8 ${
                      index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-4 md:left-1/2 w-3 h-3 bg-primary rounded-full md:-translate-x-1/2 z-10" />
                    
                    <div className={`ml-12 md:ml-0 md:w-1/2 ${index % 2 === 0 ? 'md:pr-8 md:text-right' : 'md:pl-8'}`}>
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-4">
                          <Badge variant="outline" className="mb-2">{phase.duration}</Badge>
                          <h4 className="font-semibold text-foreground">{phase.phase}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{phase.description}</p>
                        </CardContent>
                      </Card>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Tools Used */}
        <section className="py-12 md:py-16 bg-muted/30">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                <Wrench className="h-6 w-6 text-accent" />
                Tools Used
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto"
            >
              {caseStudy.toolsUsed.map((tool, index) => (
                <Badge key={index} variant="secondary" className="px-4 py-2 text-sm">
                  {tool}
                </Badge>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Final Quote */}
        <section className="py-12 md:py-16 bg-gradient-hero">
          <div className="container px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center"
            >
              <Quote className="h-12 w-12 text-primary-foreground/30 mx-auto mb-6" />
              <blockquote className="text-xl md:text-2xl font-display text-primary-foreground italic mb-6">
                "{caseStudy.testimonialHighlight}"
              </blockquote>
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary-foreground">
                    {caseStudy.name.charAt(0)}
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-primary-foreground">{caseStudy.name}</p>
                  <p className="text-sm text-primary-foreground/80">{caseStudy.role}, {caseStudy.agency}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Navigation */}
        <section className="py-12 bg-background border-t border-border">
          <div className="container px-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <Button variant="outline" asChild>
                <Link to={`/case-study/${prevStudy.id}`}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {prevStudy.agency}
                </Link>
              </Button>
              
              <Button asChild>
                <Link to="/auth">
                  Start Your Success Story
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button variant="outline" asChild>
                <Link to={`/case-study/${nextStudy.id}`}>
                  {nextStudy.agency}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
