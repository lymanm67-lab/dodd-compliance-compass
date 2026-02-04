import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
  DollarSign,
  Building2,
  Car,
  Home,
  Heart,
  Briefcase
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Folder className="h-5 w-5 text-primary" />
          Expense Categories
        </CardTitle>
        <CardDescription>
          Provider-specific categories with tax guidance
        </CardDescription>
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
                    
                    return (
                      <motion.div
                        key={category.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`
                          flex items-center justify-between p-3 rounded-lg border cursor-pointer
                          transition-all duration-200
                          ${isSelected 
                            ? "border-primary bg-primary/5" 
                            : "border-border hover:border-primary/50 hover:bg-muted/50"
                          }
                        `}
                        onClick={() => onCategorySelect?.(category)}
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
                            <Badge variant="outline" className="text-xs">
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
                          <ChevronRight className={`h-4 w-4 transition-transform ${isSelected ? "rotate-90 text-primary" : "text-muted-foreground"}`} />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
