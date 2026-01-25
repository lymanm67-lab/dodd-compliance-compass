import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Shield, 
  Fingerprint, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  Clock, 
  FileText, 
  Users,
  DollarSign,
  RefreshCw,
  Bell
} from "lucide-react";

export function RapbackARCSGuide() {
  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          RAPBACK & ARCS Background Check System
        </CardTitle>
        <CardDescription>
          Essential guide to enrolling in Ohio's continuous background monitoring system for DD providers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Overview */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 text-center">
            <Fingerprint className="h-8 w-8 mx-auto text-primary mb-2" />
            <h4 className="font-semibold">RAPBACK</h4>
            <p className="text-sm text-muted-foreground">
              Continuous FBI background monitoring
            </p>
          </div>
          <div className="p-4 bg-[hsl(var(--traffic-green))]/5 rounded-lg border border-[hsl(var(--traffic-green))]/20 text-center">
            <Shield className="h-8 w-8 mx-auto text-[hsl(var(--traffic-green))] mb-2" />
            <h4 className="font-semibold">BCII</h4>
            <p className="text-sm text-muted-foreground">
              Bureau of Criminal Investigation checks
            </p>
          </div>
          <div className="p-4 bg-accent/5 rounded-lg border border-accent/20 text-center">
            <FileText className="h-8 w-8 mx-auto text-accent mb-2" />
            <h4 className="font-semibold">ARCS</h4>
            <p className="text-sm text-muted-foreground">
              DODD's certification portal system
            </p>
          </div>
        </div>

        {/* What is RAPBACK */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <h4 className="font-semibold flex items-center gap-2 mb-3">
            <Bell className="h-4 w-4 text-primary" />
            What is RAPBACK?
          </h4>
          <p className="text-sm text-muted-foreground mb-3">
            RAPBACK (Record of Arrest and Prosecution BACKground) is an FBI service that provides 
            ongoing status notifications to authorized entities regarding criminal history record 
            information about individuals. For DD providers, this means:
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
              <span>Automatic notification when an employee is arrested or charged</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
              <span>Eliminates need for repeated fingerprint-based background checks</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
              <span>Immediate awareness of new criminal activity for existing employees</span>
            </li>
          </ul>
        </div>

        {/* ARCS Portal */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="arcs">
            <AccordionTrigger className="text-left">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                ARCS Portal: Initial & Renewal Certification
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                ARCS (Application and Registration Certification System) is DODD's online portal 
                for provider certification, background checks, and registry verification.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 border rounded-lg">
                  <h5 className="font-medium mb-2">Initial Certification Steps</h5>
                  <ol className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">1</span>
                      Create ARCS account at dodd.ohio.gov
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">2</span>
                      Complete application for provider type
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">3</span>
                      Submit background check requests for all staff
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">4</span>
                      Schedule fingerprinting appointments
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">5</span>
                      Enroll in RAPBACK for continuous monitoring
                    </li>
                  </ol>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <h5 className="font-medium mb-2">Renewal Requirements</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>Submit renewal 90 days before expiration</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>Update staff background checks as needed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>Verify training compliance for all employees</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>Confirm RAPBACK enrollment is current</span>
                    </li>
                  </ul>
                </div>
              </div>

              <Button variant="outline" className="gap-2" asChild>
                <a 
                  href="https://dodd.ohio.gov/providers/initial-renewal-certification" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4" />
                  Access DODD ARCS Portal
                </a>
              </Button>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="bcii">
            <AccordionTrigger className="text-left">
              <div className="flex items-center gap-2">
                <Fingerprint className="h-4 w-4 text-primary" />
                BCI/FBI Background Check Process
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    Required Checks
                  </h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                      <span><strong>BCI Check:</strong> Ohio criminal history search</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                      <span><strong>FBI Check:</strong> National criminal database search</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                      <span><strong>RAPBACK Enrollment:</strong> Continuous monitoring</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                      <span><strong>Registry Checks:</strong> Sex offender, abuse registries</span>
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    Timelines & Costs
                  </h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>BCI Check: ~$22 (Ohio residents)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>FBI Check: ~$24 (additional)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>Processing: 3-5 business days typical</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span>RAPBACK: Ongoing (no renewal needed)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rapback-enrollment">
            <AccordionTrigger className="text-left">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                RAPBACK Enrollment Steps
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-medium text-amber-700">Important</h5>
                    <p className="text-sm text-muted-foreground">
                      RAPBACK enrollment is now <strong>required</strong> for all DODD-certified provider employees. 
                      Failure to enroll can result in certification issues.
                    </p>
                  </div>
                </div>
              </div>

              <ol className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm shrink-0">1</span>
                  <div>
                    <h5 className="font-medium">Access ARCS Portal</h5>
                    <p className="text-sm text-muted-foreground">
                      Log in to the DODD ARCS system with your provider credentials
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm shrink-0">2</span>
                  <div>
                    <h5 className="font-medium">Select Employee for RAPBACK</h5>
                    <p className="text-sm text-muted-foreground">
                      Navigate to staff management and select the employee to enroll
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm shrink-0">3</span>
                  <div>
                    <h5 className="font-medium">Complete Fingerprinting</h5>
                    <p className="text-sm text-muted-foreground">
                      Schedule appointment at authorized WebCheck location for electronic fingerprinting
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm shrink-0">4</span>
                  <div>
                    <h5 className="font-medium">Pay Required Fees</h5>
                    <p className="text-sm text-muted-foreground">
                      Submit payment for background check and RAPBACK enrollment
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm shrink-0">5</span>
                  <div>
                    <h5 className="font-medium">Receive Confirmation</h5>
                    <p className="text-sm text-muted-foreground">
                      DODD will notify you when RAPBACK enrollment is complete and active
                    </p>
                  </div>
                </li>
              </ol>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="disqualifying">
            <AccordionTrigger className="text-left">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Disqualifying Offenses
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Certain criminal convictions will disqualify an individual from working with 
                individuals with developmental disabilities. Key categories include:
              </p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 border border-destructive/20 rounded-lg bg-destructive/5">
                  <h5 className="font-medium text-destructive mb-2">Absolute Bars (Permanent)</h5>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Murder or voluntary manslaughter</li>
                    <li>• Sexual offenses (rape, sexual battery)</li>
                    <li>• Crimes against children</li>
                    <li>• Patient abuse or neglect</li>
                    <li>• Aggravated robbery with violence</li>
                  </ul>
                </div>
                
                <div className="p-3 border border-amber-500/20 rounded-lg bg-amber-500/5">
                  <h5 className="font-medium text-amber-700 mb-2">Conditional Bars (Time-Limited)</h5>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Theft offenses (10-year bar)</li>
                    <li>• Drug offenses (varies by severity)</li>
                    <li>• Assault (depends on circumstances)</li>
                    <li>• DUI/OVI (may be conditional)</li>
                  </ul>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Note: This is not an exhaustive list. Always consult current DODD regulations 
                and ORC 5123.081 for complete disqualifying offense criteria.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t">
          <Button variant="outline" className="gap-2" asChild>
            <a 
              href="https://dodd.ohio.gov/providers/initial-renewal-certification" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              DODD Certification Portal
            </a>
          </Button>
          <Button variant="outline" className="gap-2" asChild>
            <a 
              href="https://www.ohioattorneygeneral.gov/Services/Ohio-RAPBACK" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              Ohio RAPBACK Info
            </a>
          </Button>
          <Button variant="outline" className="gap-2" asChild>
            <a 
              href="https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              Find WebCheck Location
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
