import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronDown, 
  Briefcase, 
  GraduationCap, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  HelpCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";

interface ExitModel {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  description: string;
  whatItLooksLike: string;
  keyElements: string[];
  bestFitFor: string[];
  risks: string;
  audioScript: string;
  color: string;
}

const EXIT_MODELS: ExitModel[] = [
  {
    id: "legacy",
    title: "The Legacy Exit Model",
    subtitle: "Full Retirement and Divestment",
    icon: <Briefcase className="w-5 h-5" />,
    description: "Use this when teaching owners how to step away completely while protecting licensure, staff stability, and the people served.",
    whatItLooksLike: "The owner is ready to fully step away from day-to-day operations and ownership. This is a true exit. The agency transitions to a new owner or leadership team with no ongoing involvement from the retiring provider.",
    keyElements: [
      "Successor identified and vetted early, ideally 12 to 24 months in advance",
      "Transfer of licensure responsibility approved by DODD",
      "Clear ownership transfer documents and updated governing authority",
      "Staff, ISP teams, and stakeholders notified in a structured way",
      "Financial, compliance, and policy systems stabilized before exit",
    ],
    bestFitFor: [
      "Owners who are confident they are done",
      "Agencies with strong internal leadership or a buyer in place",
      "Providers who want clarity, finality, and peace of mind",
    ],
    risks: "Loss of certification, leadership gaps, staff turnover and service disruption if rushed",
    audioScript: "The Legacy Exit Model is for owners ready to fully step away. This is a complete exit where the agency transitions to new ownership with no ongoing involvement. Key elements include identifying a successor 12 to 24 months in advance, obtaining DODD approval for licensure transfer, preparing ownership documents, notifying staff and stakeholders properly, and stabilizing all systems before exit. This model is best for owners who are confident they are done and want clarity and finality. However, rushing this process risks loss of certification, leadership gaps, and staff turnover.",
    color: "purple",
  },
  {
    id: "guided",
    title: "The Guided Transition Model",
    subtitle: "Advisory Role for 1 to 3 Years",
    icon: <GraduationCap className="w-5 h-5" />,
    description: "Ideal for founders who want to preserve culture, mentor the next leader, and ensure a smooth post-retirement transition without remaining operationally responsible.",
    whatItLooksLike: "The owner retires from daily operations but stays on as an advisor, mentor, or board-level leader for a defined period. The new leader runs the agency, while the former owner provides institutional knowledge and stability.",
    keyElements: [
      "Written advisory agreement with clear scope and timeline",
      "Gradual transfer of authority and decision-making",
      "Coaching support for the incoming leader",
      "Founder steps out of compliance roles but remains a strategic resource",
      "Clear communication to DODD and staff about roles",
    ],
    bestFitFor: [
      "Founders who care deeply about legacy",
      "Agencies transitioning to internal leadership",
      "Providers who want to protect culture and quality",
    ],
    risks: "Confusion over authority, founder unintentionally undermining the new leader, staff unsure who is really in charge",
    audioScript: "The Guided Transition Model allows owners to step back while staying involved as an advisor for 1 to 3 years. The new leader runs day-to-day operations while the former owner provides mentoring and institutional knowledge. Key elements include a written advisory agreement, gradual authority transfer, coaching for the new leader, and clear communication to DODD and staff about who is responsible for what. This works best for founders who care about legacy and want to protect culture. The main risk is confusion over authority if roles are not clearly defined.",
    color: "blue",
  },
  {
    id: "continuity",
    title: "The Continuity Safeguard Model",
    subtitle: "Strategic Pause and Preparedness Plan",
    icon: <Shield className="w-5 h-5" />,
    description: "Designed for owners who are unsure about timing but committed to compliance, risk reduction, and uninterrupted service delivery.",
    whatItLooksLike: "The owner is unsure about retirement timing or the right successor. Instead of delaying planning, they implement a contingency-based succession plan that protects the agency now and buys time to decide later.",
    keyElements: [
      "Interim leadership plan if the owner becomes unavailable",
      "Documented decision authority and emergency delegation",
      "Identified internal leaders with development plans",
      "Updated policies, compliance calendars, and monitoring systems",
      "Annual succession review tied to agency risk management",
    ],
    bestFitFor: [
      "Owners who are tired but not finished",
      "Agencies dependent on one key person",
      "Providers who want flexibility without exposure",
    ],
    risks: "DODD does not wait for certainty—they expect readiness. Without this planning, agencies are exposed if the owner becomes incapacitated.",
    audioScript: "The Continuity Safeguard Model is for owners unsure about timing who want to be prepared without making final decisions. Instead of delaying planning, you implement a contingency-based succession plan that protects the agency now. Key elements include an interim leadership plan, documented emergency delegation, identified internal leaders with development plans, and annual succession reviews. This works best for owners who are tired but not finished, or agencies dependent on one key person. Remember, DODD does not wait for certainty. They expect readiness. This model reduces risk even if your final decision is still evolving.",
    color: "amber",
  },
];

export function ExitModelsSection() {
  const [expandedModel, setExpandedModel] = useState<string | null>("legacy");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);

  const speakModel = async (model: ExitModel, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.speechSynthesis) {
      return;
    }

    if (isSpeaking && currentAudio === model.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(model.audioScript);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(model.id);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const collapseAll = () => setExpandedModel(null);
  const expandAll = () => setExpandedModel("legacy");

  const getColorClasses = (color: string, expanded: boolean) => {
    const colors: Record<string, { bg: string; border: string; text: string; icon: string }> = {
      purple: {
        bg: expanded ? "bg-purple-500/10" : "bg-card",
        border: expanded ? "border-purple-500/30" : "border-border",
        text: "text-purple-600",
        icon: "bg-purple-500/20 text-purple-500",
      },
      blue: {
        bg: expanded ? "bg-blue-500/10" : "bg-card",
        border: expanded ? "border-blue-500/30" : "border-border",
        text: "text-blue-600",
        icon: "bg-blue-500/20 text-blue-500",
      },
      amber: {
        bg: expanded ? "bg-amber-500/10" : "bg-card",
        border: expanded ? "border-amber-500/30" : "border-border",
        text: "text-amber-600",
        icon: "bg-amber-500/20 text-amber-500",
      },
    };
    return colors[color] || colors.purple;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              Exit Models
            </CardTitle>
            <CardDescription>
              Three strategic approaches to succession planning based on your goals and timeline
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={collapseAll} className="gap-1" disabled={!expandedModel}>
              <ChevronDown className="w-4 h-4 rotate-180" />
              Collapse
            </Button>
            <Button variant="outline" size="sm" onClick={expandAll} className="gap-1">
              <ChevronDown className="w-4 h-4" />
              Expand
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {EXIT_MODELS.map((model, index) => {
          const colors = getColorClasses(model.color, expandedModel === model.id);
          
          return (
            <Collapsible
              key={model.id}
              open={expandedModel === model.id}
              onOpenChange={() => setExpandedModel(expandedModel === model.id ? null : model.id)}
            >
              <CollapsibleTrigger asChild>
                <div
                  className={cn(
                    "flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all hover:bg-muted/50",
                    colors.bg,
                    colors.border
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", colors.icon)}>
                      {model.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{model.title}</p>
                        <Badge variant="outline" className="text-xs">
                          Scenario {index + 1}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{model.subtitle}</p>
                    </div>
                  </div>
                  <ChevronDown className={cn("w-5 h-5 transition-transform", expandedModel === model.id && "rotate-180")} />
                </div>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <AnimatePresence>
                  {expandedModel === model.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-4 pb-4"
                    >
                      <div className="mt-3 p-4 rounded-lg bg-muted/30 space-y-4">
                        {/* Audio Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => speakModel(model, e)}
                          className="gap-2"
                        >
                          {isSpeaking && currentAudio === model.id ? (
                            <>
                              <VolumeX className="w-4 h-4" />
                              Stop Audio
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-4 h-4" />
                              Listen to Explanation
                            </>
                          )}
                        </Button>

                        {/* Description */}
                        <div>
                          <p className="text-sm text-muted-foreground italic">{model.description}</p>
                        </div>

                        {/* What It Looks Like */}
                        <div className="p-3 bg-background rounded-lg border">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">What This Looks Like</p>
                          <p className="text-sm">{model.whatItLooksLike}</p>
                        </div>

                        {/* Key Elements */}
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                          <h5 className="font-medium text-primary flex items-center gap-2 mb-3">
                            <CheckCircle className="w-4 h-4" />
                            Key Elements
                          </h5>
                          <ul className="space-y-2">
                            {model.keyElements.map((element, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">✓</span>
                                {element}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Best Fit For */}
                        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                          <h5 className="font-medium text-blue-600 flex items-center gap-2 mb-3">
                            <CheckCircle className="w-4 h-4" />
                            Best Fit For
                          </h5>
                          <ul className="space-y-2">
                            {model.bestFitFor.map((fit, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-blue-500 mt-1">→</span>
                                {fit}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Risks */}
                        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                          <h5 className="font-medium text-amber-600 flex items-center gap-2 mb-2">
                            <AlertTriangle className="w-4 h-4" />
                            Risk If Not Planned Properly
                          </h5>
                          <p className="text-sm text-amber-800">{model.risks}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CollapsibleContent>
            </Collapsible>
          );
        })}

        {/* Bottom Line Message */}
        <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 mt-6">
          <h4 className="font-semibold flex items-center gap-2 mb-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            Bottom Line
          </h4>
          <p className="text-sm text-muted-foreground mb-3">
            Succession is not about leaving. It is about protecting people, services, and licensure. 
            The worst plan is no plan. The best plan is the one that matches your reality today while preparing you for tomorrow.
          </p>
          <div className="p-3 bg-background rounded-lg border">
            <p className="text-sm font-medium">Reflective Question:</p>
            <p className="text-sm text-muted-foreground italic">
              If something unexpected happened tomorrow, would your agency continue serving people with the same quality, compliance, and leadership?
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}