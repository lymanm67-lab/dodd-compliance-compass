import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  DollarSign, 
  Users, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  FileText, 
  Info,
  Calculator,
  Building2,
  Clock,
  HelpCircle
} from "lucide-react";

const eligibleServices = [
  { code: "T2021", name: "Day Services (Adult Day Support)" },
  { code: "T2016", name: "Homemaker/Personal Care (HPC)" },
  { code: "S5150", name: "Residential - Supported Living" },
  { code: "H2016", name: "Vocational Habilitation" },
  { code: "T1020", name: "Non-Medical Transportation" },
  { code: "T2025", name: "Community Integration / Community Inclusion" },
  { code: "H0043", name: "Shared Living" },
];

const quarterlyTimeline = [
  { quarter: "Q1", period: "Jan – Mar", paymentWindow: "April – May", status: "completed" },
  { quarter: "Q2", period: "Apr – Jun", paymentWindow: "July – August", status: "completed" },
  { quarter: "Q3", period: "Jul – Sep", paymentWindow: "October – November", status: "upcoming" },
  { quarter: "Q4", period: "Oct – Dec", paymentWindow: "January – February", status: "upcoming" },
];

const faqs = [
  {
    question: "How is the retention payment calculated?",
    answer: "The retention payment is calculated as 6.5% of the total claims for eligible waiver services PAID in a given quarter. This applies to both agency providers and independent providers."
  },
  {
    question: "Who is eligible to receive the DSP retention payment?",
    answer: "Both independent providers and DSPs employed by agency waiver providers who deliver eligible Home and Community-Based Services (HCBS) waiver services are eligible. The funds are intended to go directly to DSPs, not retained by the agency."
  },
  {
    question: "How are the payments funded?",
    answer: "The retention payments are funded through local funds provided by County Boards of Developmental Disabilities and federal Medicaid match. This was authorized through House Bill 45 by the Ohio Legislature."
  },
  {
    question: "Do agency providers keep the retention payment?",
    answer: "No. Agency providers are expected to pass the full retention payment through to their DSPs. DODD may require attestation that funds were distributed to direct support professionals."
  },
  {
    question: "What documentation do I need to maintain?",
    answer: "Agencies should maintain records of: (1) Eligible claims paid in each quarter, (2) Retention payment amounts received, (3) Distribution records showing payments made to individual DSPs, and (4) Any attestation forms required by DODD or your County Board."
  },
  {
    question: "What if I'm a new provider mid-quarter?",
    answer: "New providers are eligible based on claims paid during the quarter, even if they didn't operate for the full quarter. Your retention payment will be proportional to your paid claims during the period you were active."
  },
];

export function DSPRetentionPayment() {
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg sm:text-xl">DSP Retention Payment Initiative</CardTitle>
                <CardDescription className="text-sm mt-1">
                  Ohio DODD quarterly incentive for Direct Support Professionals
                </CardDescription>
              </div>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active Program</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-background/60 rounded-lg p-4 border border-border/50">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                The DSP Retention Payment Initiative provides quarterly payments equal to <span className="text-foreground font-semibold">6.5% of total eligible claims paid</span> each quarter. 
                Funded by county boards and federal Medicaid match, it incentivizes continued service to individuals with developmental disabilities receiving HCBS waiver services.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <Calculator className="w-8 h-8 text-emerald-400" />
              <div>
                <p className="text-2xl font-bold text-emerald-300">6.5%</p>
                <p className="text-xs text-muted-foreground">Of paid claims</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-500/20 bg-blue-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-blue-300">Quarterly</p>
                <p className="text-xs text-muted-foreground">Payment frequency</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-purple-500/20 bg-purple-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-purple-400" />
              <div>
                <p className="text-2xl font-bold text-purple-300">DSPs</p>
                <p className="text-xs text-muted-foreground">Must go to staff</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8 text-amber-400" />
              <div>
                <p className="text-2xl font-bold text-amber-300">County</p>
                <p className="text-xs text-muted-foreground">Board funded</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eligible Services */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Eligible Waiver Services
            </CardTitle>
            <CardDescription className="text-xs">
              HCBS waiver service codes qualifying for the 6.5% retention payment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {eligibleServices.map((service) => (
                <div key={service.code} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 border border-border/50">
                  <span className="text-sm">{service.name}</span>
                  <Badge variant="outline" className="font-mono text-xs">{service.code}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quarterly Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Quarterly Payment Timeline
            </CardTitle>
            <CardDescription className="text-xs">
              When retention payments are calculated and distributed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {quarterlyTimeline.map((q) => (
                <div key={q.quarter} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                    q.status === 'completed' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {q.quarter}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Service Period: {q.period}</p>
                    <p className="text-xs text-muted-foreground">Payment Window: {q.paymentWindow}</p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] ${
                    q.status === 'completed' 
                      ? 'border-green-500/30 text-green-400' 
                      : 'border-blue-500/30 text-blue-400'
                  }`}>
                    {q.status === 'completed' ? 'Completed' : 'Upcoming'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Provider Requirements */}
      <Card className="border-amber-500/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Agency Provider Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">You Must:</h4>
              <ul className="space-y-2">
                {[
                  "Pass 100% of retention funds to DSPs",
                  "Maintain distribution records per DSP",
                  "Submit attestation forms when required",
                  "Track eligible claims by quarter"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">Do Not:</h4>
              <ul className="space-y-2">
                {[
                  "Retain any portion of DSP retention funds",
                  "Offset wages or benefits with retention payments",
                  "Delay distribution beyond the payment window",
                  "Comingle retention funds with operating accounts"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-sm text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Official DODD Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                title: "DSP Retention Payment Page",
                url: "https://dodd.ohio.gov/providers/RetentionPayment",
                desc: "Official DODD retention payment initiative page"
              },
              {
                title: "Independent Provider Quick Reference",
                url: "https://dodd.ohio.gov/wps/wcm/connect/gov/f510e723-2ae3-4428-b293-143af13a942a/Independent+Provider+-+DSP+Retention+Payment+Initiative.pdf",
                desc: "PDF guide for independent providers"
              },
              {
                title: "DODD Provider Resources",
                url: "https://dodd.ohio.gov/providers",
                desc: "General provider information and resources"
              },
              {
                title: "House Bill 45 (Authorization)",
                url: "https://www.legislature.ohio.gov/legislation/134/hb45",
                desc: "Legislative authorization for retention payments"
              }
            ].map((resource, i) => (
              <a
                key={i}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-3 rounded-lg border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium group-hover:text-primary transition-colors">{resource.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{resource.desc}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                </div>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
