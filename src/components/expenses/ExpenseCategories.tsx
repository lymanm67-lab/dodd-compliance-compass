import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Folder, 
  FolderOpen, 
  Volume2, 
  VolumeX,
  ChevronRight,
  ChevronDown,
  DollarSign,
  Building2,
  Car,
  Home,
  Heart,
  Briefcase,
  Settings,
  Info,
  FileText
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { CategoryManagementDialog } from "./CategoryManagementDialog";

interface ExpenseCategory {
  id: string;
  name: string;
  description: string | null;
  provider_type: string | null;
  tax_deductible: boolean;
  tts_guidance: string | null;
  audit_notes: string | null;
  sort_order: number;
}

interface ExpenseCategoriesProps {
  providerType?: string;
  selectedCategoryId?: string;
  onCategorySelect?: (category: ExpenseCategory) => void;
}

const providerIcons: Record<string, any> = {
  general: Briefcase,
  group_home: Home,
  nemt: Car,
  home_health: Heart,
  day_program: Building2,
};

export function ExpenseCategories({ 
  providerType = "general", 
  selectedCategoryId,
  onCategorySelect 
}: ExpenseCategoriesProps) {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [speakingCategoryId, setSpeakingCategoryId] = useState<string | null>(null);
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [managementOpen, setManagementOpen] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [providerType]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("expense_categories")
        .select("*")
        .or(`provider_type.eq.general,provider_type.eq.${providerType}`)
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (category: ExpenseCategory, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (speakingCategoryId === category.id) {
      stopSpeaking();
      setSpeakingCategoryId(null);
    } else {
      stopSpeaking();
      if (category.tts_guidance) {
        speakText(category.tts_guidance);
        setSpeakingCategoryId(category.id);
      }
    }
  };

  const handleExpandToggle = (categoryId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCategoryId(expandedCategoryId === categoryId ? null : categoryId);
  };

  const handleCategoryClick = (category: ExpenseCategory) => {
    onCategorySelect?.(category);
  };

  const groupedCategories = categories.reduce((acc, cat) => {
    const type = cat.provider_type || "general";
    if (!acc[type]) acc[type] = [];
    acc[type].push(cat);
    return acc;
  }, {} as Record<string, ExpenseCategory[]>);

  const providerLabels: Record<string, string> = {
    general: "General Expenses",
    group_home: "Group Home Specific",
    nemt: "NEMT Specific",
    home_health: "Home Health Specific",
    day_program: "Day Program Specific",
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Folder className="h-5 w-5 text-primary" />
                Expense Categories
              </CardTitle>
              <CardDescription>
                Provider-specific categories with tax guidance
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setManagementOpen(true)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Manage
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            {Object.entries(groupedCategories).map(([type, cats]) => {
              const Icon = providerIcons[type] || Briefcase;
              return (
                <div key={type} className="mb-6 last:mb-0">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <h4 className="text-sm font-medium text-muted-foreground">
                      {providerLabels[type] || type}
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {cats.map((category) => {
                      const isSelected = selectedCategoryId === category.id;
                      const isSpeaking = speakingCategoryId === category.id;
                      const isExpanded = expandedCategoryId === category.id;
                      const hasDetails = category.tts_guidance || category.audit_notes;
                      
                      return (
                        <div key={category.id}>
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`
                              flex items-center justify-between p-3 rounded-lg border cursor-pointer
                              transition-all duration-200
                              ${isSelected 
                                ? "border-primary bg-primary/5" 
                                : "border-border hover:border-primary/50 hover:bg-muted/50"
                              }
                              ${isExpanded ? "rounded-b-none" : ""}
                            `}
                            onClick={() => handleCategoryClick(category)}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              {isSelected ? (
                                <FolderOpen className="h-4 w-4 text-primary shrink-0" />
                              ) : (
                                <Folder className="h-4 w-4 text-muted-foreground shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="font-medium text-sm truncate">{category.name}</p>
                                {category.description && (
                                  <p className="text-xs text-muted-foreground truncate">
                                    {category.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {category.tax_deductible && (
                                <Badge 
                                  variant="outline" 
                                  className="text-xs cursor-pointer hover:bg-primary/10"
                                  onClick={(e) => handleExpandToggle(category.id, e)}
                                >
                                  <DollarSign className="h-3 w-3 mr-1" />
                                  Tax
                                </Badge>
                              )}
                              {category.tts_guidance && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={(e) => handleSpeak(category, e)}
                                >
                                  {isSpeaking ? (
                                    <VolumeX className="h-4 w-4 text-primary" />
                                  ) : (
                                    <Volume2 className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                              {hasDetails && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={(e) => handleExpandToggle(category.id, e)}
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4 text-primary" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </motion.div>
                          
                          {/* Expanded Details */}
                          <AnimatePresence>
                            {isExpanded && hasDetails && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="border border-t-0 rounded-b-lg p-4 bg-muted/30 space-y-3">
                                  {category.tax_deductible && (
                                    <div className="flex items-start gap-2">
                                      <DollarSign className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-sm font-medium text-primary">Tax Deductible</p>
                                        <p className="text-xs text-muted-foreground">
                                          This expense category qualifies for tax deductions
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {category.tts_guidance && (
                                    <div className="flex items-start gap-2">
                                      <Info className="h-4 w-4 text-secondary-foreground mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-sm font-medium">Tax Guidance</p>
                                        <p className="text-xs text-muted-foreground">
                                          {category.tts_guidance}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {category.audit_notes && (
                                    <div className="flex items-start gap-2">
                                      <FileText className="h-4 w-4 text-accent-foreground mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-sm font-medium">Audit Notes</p>
                                        <p className="text-xs text-muted-foreground">
                                          {category.audit_notes}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </ScrollArea>
        </CardContent>
      </Card>

      <CategoryManagementDialog
        open={managementOpen}
        onOpenChange={setManagementOpen}
        providerType={providerType}
        onCategoriesUpdated={fetchCategories}
      />
    </>
  );
}
