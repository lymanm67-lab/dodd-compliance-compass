import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Clock, AlertTriangle, ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TextToSpeech } from "@/components/TextToSpeech";

const MCO_DATA = [
  {
    name: "Buckeye Health Plan",
    color: "bg-blue-500",
    timely: "365 days",
    quirks: ["Requires prior auth for T1019 >40 hrs/wk", "EDI preferred, portal for corrections"],
    commonDenials: ["Missing PA number", "Units exceed approved"],
    portalUrl: "https://www.buckeyehealthplan.com/providers",
  },
  {
    name: "CareSource Ohio",
    color: "bg-green-500",
    timely: "180 days",
    quirks: ["Strict NPI validation", "Requires service location on all claims"],
    commonDenials: ["Invalid NPI", "Missing place of service"],
    portalUrl: "https://www.caresource.com/providers",
  },
  {
    name: "Molina Healthcare",
    color: "bg-purple-500",
    timely: "365 days",
    quirks: ["Separate portal for behavioral health", "Weekly batch processing"],
    commonDenials: ["Duplicate claim", "Service not covered"],
    portalUrl: "https://www.molinahealthcare.com/providers",
  },
  {
    name: "UnitedHealthcare CP",
    color: "bg-orange-500",
    timely: "180 days",
    quirks: ["Requires taxonomy code", "Real-time eligibility checks recommended"],
    commonDenials: ["Member not eligible", "Authorization expired"],
    portalUrl: "https://www.uhccommunityplan.com",
  },
  {
    name: "Aetna Better Health",
    color: "bg-red-500",
    timely: "365 days",
    quirks: ["EDI 837P only for professional claims", "Appeals within 60 days"],
    commonDenials: ["Timely filing", "Invalid modifier"],
    portalUrl: "https://www.aetnabetterhealth.com/ohio",
  },
  {
    name: "AmeriHealth Caritas",
    color: "bg-teal-500",
    timely: "180 days",
    quirks: ["NaviNet portal integration", "Requires rendering provider NPI"],
    commonDenials: ["Missing rendering NPI", "Service bundled"],
    portalUrl: "https://www.amerihealthcaritasoh.com",
  },
];

export function MCOProcessingTips() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Building2 className="h-4 w-4" />
          MCO Processing Tips
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {MCO_DATA.map((mco) => (
            <AccordionItem key={mco.name} value={mco.name}>
              <AccordionTrigger className="text-sm py-2">
                <div className="flex items-center gap-2 flex-1">
                  <div className={`w-2 h-2 rounded-full ${mco.color}`} />
                  <span className="flex-1">{mco.name}</span>
                  <div onClick={(e) => e.stopPropagation()}>
                    <TextToSpeech
                      text={`${mco.name}. Timely filing deadline: ${mco.timely}. Key requirements: ${mco.quirks.join(". ")}. Common denials: ${mco.commonDenials.join(". ")}`}
                      className="h-6 w-6"
                    />
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>Timely filing: <strong>{mco.timely}</strong></span>
                </div>
                <div>
                  <p className="font-medium mb-1">Key Requirements:</p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                    {mco.quirks.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium mb-1 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3 text-destructive" />
                    Common Denials:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {mco.commonDenials.map((d, i) => (
                      <Badge key={i} variant="outline" className="text-[10px]">{d}</Badge>
                    ))}
                  </div>
                </div>
                <a
                  href={mco.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  Provider Portal <ExternalLink className="h-3 w-3" />
                </a>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
