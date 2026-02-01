import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Clock, Search, Shield, Phone } from "lucide-react";
import { motion } from "framer-motion";

export interface MUICategory {
  id: string;
  label: string;
  severity: "critical" | "high" | "medium";
  reportTime: string;
  description: string;
}

export const MUI_CATEGORIES: MUICategory[] = [
  { id: "abuse", label: "Abuse", severity: "critical", reportTime: "Immediately", description: "Physical, Sexual, or Verbal abuse" },
  { id: "neglect", label: "Neglect", severity: "critical", reportTime: "Immediately", description: "Failure to provide necessary care" },
  { id: "exploitation", label: "Exploitation", severity: "critical", reportTime: "Immediately", description: "Financial or other exploitation" },
  { id: "misappropriation", label: "Misappropriation", severity: "high", reportTime: "Immediately", description: "Theft or misuse of property" },
  { id: "death", label: "Death", severity: "critical", reportTime: "Immediately", description: "Death of an individual" },
  { id: "serious_injury", label: "Serious Injury", severity: "high", reportTime: "3 Days", description: "Injury requiring medical attention" },
  { id: "law_enforcement", label: "Law Enforcement", severity: "high", reportTime: "3 Days", description: "Police or legal involvement" },
  { id: "missing", label: "Missing Person", severity: "critical", reportTime: "Immediately", description: "Individual whereabouts unknown" },
  { id: "rights_violation", label: "Rights Violation", severity: "medium", reportTime: "3 Days", description: "Violation of individual rights" },
  { id: "prohibited_measures", label: "Prohibited Measures", severity: "high", reportTime: "3 Days", description: "Use of prohibited interventions" },
  { id: "peer_to_peer", label: "Peer-to-Peer Act", severity: "medium", reportTime: "3 Days", description: "Incident between individuals" },
  { id: "medication_error", label: "Medication Error", severity: "medium", reportTime: "3 Days", description: "Significant medication mistake" },
  { id: "unapproved_behavior", label: "Unapproved Behavior Support", severity: "medium", reportTime: "3 Days", description: "Unauthorized behavior intervention" },
];

interface IncidentCategorySelectorProps {
  selectedCategory: string;
  onSelect: (category: MUICategory) => void;
}

export function IncidentCategorySelector({ selectedCategory, onSelect }: IncidentCategorySelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = MUI_CATEGORIES.filter(cat =>
    cat.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedMUI = MUI_CATEGORIES.find(c => c.id === selectedCategory);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "critical": return { bg: "bg-destructive/10", border: "border-destructive/30", text: "text-destructive", badge: "bg-destructive text-destructive-foreground" };
      case "high": return { bg: "bg-orange-500/10", border: "border-orange-500/30", text: "text-orange-600 dark:text-orange-400", badge: "bg-orange-500 text-white" };
      default: return { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-600 dark:text-amber-400", badge: "bg-amber-500 text-white" };
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Select Incident Type
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Categories List */}
          <ScrollArea className="h-[320px] pr-2">
            <div className="space-y-2">
              {filteredCategories.map((category) => {
                const styles = getSeverityStyles(category.severity);
                const isSelected = selectedCategory === category.id;
                
                return (
                  <motion.button
                    key={category.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => onSelect(category)}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      isSelected 
                        ? `${styles.bg} ${styles.border}` 
                        : "border-transparent bg-muted/50 hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{category.label}</span>
                          <Badge className={`text-[10px] px-1.5 py-0 ${styles.badge}`}>
                            {category.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {category.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Clock className="h-3 w-3" />
                        {category.reportTime}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Selected Category Info */}
      {selectedMUI && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className={`${getSeverityStyles(selectedMUI.severity).border} border-2`}>
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${getSeverityStyles(selectedMUI.severity).bg}`}>
                  <AlertTriangle className={`h-5 w-5 ${getSeverityStyles(selectedMUI.severity).text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm">{selectedMUI.label}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Report to County Board: <strong>{selectedMUI.reportTime}</strong>
                  </p>
                  {selectedMUI.severity === "critical" && (
                    <div className="flex items-center gap-2 mt-2 p-2 rounded bg-destructive/10 text-destructive text-xs">
                      <Phone className="h-3 w-3" />
                      <span>Call 911 if immediate danger exists</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
