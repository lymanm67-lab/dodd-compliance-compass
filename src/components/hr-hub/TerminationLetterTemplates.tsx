import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Copy,
  Download,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  UserMinus,
  Calendar,
  TrendingDown,
  Shield,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { TERMINATION_LETTER_TEMPLATES, type TerminationLetter } from "@/data/hrHubData";

const TYPE_CONFIG = {
  attendance: {
    icon: <Clock className="w-4 h-4" />,
    label: "Attendance",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  performance: {
    icon: <TrendingDown className="w-4 h-4" />,
    label: "Performance",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  behavior: {
    icon: <Shield className="w-4 h-4" />,
    label: "Misconduct",
    color: "text-destructive",
    bgColor: "bg-destructive/10",
    borderColor: "border-destructive/30"
  },
  rif: {
    icon: <Calendar className="w-4 h-4" />,
    label: "Layoff/RIF",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30"
  }
};

interface TerminationLetterCardProps {
  letter: TerminationLetter;
}

function TerminationLetterCard({ letter }: TerminationLetterCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showFullLetter, setShowFullLetter] = useState(false);
  const config = TYPE_CONFIG[letter.type];

  const handleCopy = () => {
    navigator.clipboard.writeText(letter.letterTemplate);
    toast.success("Letter template copied to clipboard");
  };

  const handleDownload = () => {
    const blob = new Blob([letter.letterTemplate], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${letter.id}-template.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Letter template downloaded");
  };

  return (
    <Card className={cn(
      "transition-all duration-300",
      isExpanded && "ring-2 ring-primary/20"
    )}>
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                  config.bgColor,
                  config.color
                )}>
                  {config.icon}
                </div>
                <div>
                  <CardTitle className="text-base flex items-center gap-2 flex-wrap">
                    {letter.title}
                    <Badge variant="secondary" className="text-[10px]">
                      {letter.category}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{letter.description}</p>
                </div>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform shrink-0",
                isExpanded && "rotate-180"
              )} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {/* Key Elements */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Key Elements to Include
              </h4>
              <ul className="grid md:grid-cols-2 gap-2">
                {letter.keyElements.map((element, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2 p-2 rounded bg-emerald-500/5 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    {element}
                  </li>
                ))}
              </ul>
            </div>

            {/* Warnings */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Important Warnings
              </h4>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <ul className="space-y-1.5">
                  {letter.warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span className="text-amber-700 dark:text-amber-300">{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Letter Template */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Letter Template
                </h4>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5"
                    onClick={handleCopy}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5"
                    onClick={handleDownload}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                </div>
              </div>

              <Collapsible open={showFullLetter} onOpenChange={setShowFullLetter}>
                <div className="relative">
                  <ScrollArea className={cn(
                    "rounded-lg border bg-muted/30 transition-all",
                    showFullLetter ? "h-[500px]" : "h-[200px]"
                  )}>
                    <pre className="p-4 text-xs font-mono whitespace-pre-wrap text-muted-foreground leading-relaxed">
                      {letter.letterTemplate}
                    </pre>
                  </ScrollArea>
                  
                  {!showFullLetter && (
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-muted/80 to-transparent pointer-events-none rounded-b-lg" />
                  )}
                </div>

                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-2 gap-2"
                  >
                    {showFullLetter ? (
                      <>
                        <ChevronDown className="w-4 h-4 rotate-180" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        Show Full Letter
                      </>
                    )}
                  </Button>
                </CollapsibleTrigger>
              </Collapsible>
            </div>

            {/* Usage Note */}
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-xs text-muted-foreground">
                <strong className="text-primary">Note:</strong> This template should be customized for your agency and specific situation. 
                Bracketed items [like this] indicate where you should insert specific information. 
                Consult with legal counsel before delivering termination letters, especially for misconduct-related separations.
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export function TerminationLetterTemplates() {
  const [activeTab, setActiveTab] = useState<string>("all");

  const filteredLetters = activeTab === "all" 
    ? TERMINATION_LETTER_TEMPLATES 
    : TERMINATION_LETTER_TEMPLATES.filter(l => l.type === activeTab);

  const behaviorLetters = TERMINATION_LETTER_TEMPLATES.filter(l => l.type === "behavior");
  const otherLetters = TERMINATION_LETTER_TEMPLATES.filter(l => l.type !== "behavior");

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <UserMinus className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Termination Letter Templates</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Professional separation letters for various termination scenarios
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Category Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="all" className="text-xs">
              All
            </TabsTrigger>
            <TabsTrigger value="attendance" className="text-xs gap-1">
              <Clock className="w-3 h-3 hidden sm:inline" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="performance" className="text-xs gap-1">
              <TrendingDown className="w-3 h-3 hidden sm:inline" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="behavior" className="text-xs gap-1">
              <Shield className="w-3 h-3 hidden sm:inline" />
              Misconduct
            </TabsTrigger>
            <TabsTrigger value="rif" className="text-xs gap-1">
              <Calendar className="w-3 h-3 hidden sm:inline" />
              Layoff
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4 space-y-3">
            <AnimatePresence mode="wait">
              {filteredLetters.map((letter, idx) => (
                <motion.div
                  key={letter.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <TerminationLetterCard letter={letter} />
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredLetters.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No templates found for this category.
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* General Guidance */}
        <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-muted/50 to-muted/30 border border-border">
          <h4 className="text-sm font-semibold mb-2">General Termination Best Practices</h4>
          <ul className="text-xs text-muted-foreground space-y-1.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              Always have a witness present during termination meetings
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              Prepare all documentation and final pay information before the meeting
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              Keep the meeting brief and professional—avoid arguing or over-explaining
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              Conduct terminations early in the week (not Fridays) when possible
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              Consult legal counsel for complex situations or misconduct-related terminations
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
