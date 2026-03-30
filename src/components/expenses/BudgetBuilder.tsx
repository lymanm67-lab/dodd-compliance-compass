import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trash2, Plus, PiggyBank, TrendingUp, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from "date-fns";
import { BUDGET_TEMPLATES, getTemplateForProvider, type BudgetTemplateCategory } from "@/data/budgetTemplates";
import { useBudgets, type BudgetCategory } from "@/hooks/useBudgets";
import { useAuth } from "@/hooks/useAuth";

export function BudgetBuilder() {
  const { user } = useAuth();
  const { budgets, loading, createBudget, deleteBudget, fetchBudgetCategories } = useBudgets();

  // Creation form state
  const [isCreating, setIsCreating] = useState(false);
  const [budgetName, setBudgetName] = useState("");
  const [templateId, setTemplateId] = useState("general");
  const [periodType, setPeriodType] = useState("monthly");
  const [totalAmount, setTotalAmount] = useState("");
  const [categories, setCategories] = useState<{ name: string; percent: number; amount: number }[]>([]);

  // Detail view
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<BudgetCategory[]>([]);

  // Load template categories when template changes
  useEffect(() => {
    const template = getTemplateForProvider(templateId);
    const total = parseFloat(totalAmount) || 0;
    setCategories(
      template.categories.map((c) => ({
        name: c.name,
        percent: c.percentAllocation,
        amount: Math.round((c.percentAllocation / 100) * total * 100) / 100,
      }))
    );
  }, [templateId, totalAmount]);

  const handleCreate = async () => {
    if (!budgetName.trim()) { toast.error("Budget name is required"); return; }
    const total = parseFloat(totalAmount);
    if (!total || total <= 0) { toast.error("Enter a valid total amount"); return; }

    const now = new Date();
    let periodStart: Date, periodEnd: Date;
    if (periodType === "monthly") {
      periodStart = startOfMonth(now);
      periodEnd = endOfMonth(now);
    } else if (periodType === "quarterly") {
      periodStart = startOfQuarter(now);
      periodEnd = endOfQuarter(now);
    } else {
      periodStart = startOfYear(now);
      periodEnd = endOfYear(now);
    }

    await createBudget(
      {
        name: budgetName.trim(),
        provider_type: templateId,
        period_type: periodType,
        period_start: format(periodStart, "yyyy-MM-dd"),
        period_end: format(periodEnd, "yyyy-MM-dd"),
        total_amount: total,
        is_active: true,
        notes: null,
      },
      categories.map((c, i) => ({
        category_name: c.name,
        planned_amount: c.amount,
        sort_order: i,
      }))
    );

    setIsCreating(false);
    setBudgetName("");
    setTotalAmount("");
  };

  const loadBudgetDetail = async (budgetId: string) => {
    setSelectedBudgetId(budgetId);
    const cats = await fetchBudgetCategories(budgetId);
    setSelectedCategories(cats);
  };

  const selectedBudget = budgets.find((b) => b.id === selectedBudgetId);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Detail view of a selected budget
  if (selectedBudget) {
    const totalPlanned = selectedCategories.reduce((s, c) => s + c.planned_amount, 0);
    const totalActual = selectedCategories.reduce((s, c) => s + c.actual_amount, 0);
    const overallPercent = totalPlanned > 0 ? Math.round((totalActual / totalPlanned) * 100) : 0;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">{selectedBudget.name}</h2>
            <p className="text-sm text-muted-foreground">
              {format(new Date(selectedBudget.period_start), "MMM d")} – {format(new Date(selectedBudget.period_end), "MMM d, yyyy")}
              <Badge variant="outline" className="ml-2 capitalize">{selectedBudget.period_type}</Badge>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSelectedBudgetId(null)}>← Back</Button>
        </div>

        {/* Summary bar */}
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Budget Usage</span>
              <span className="text-sm font-bold">
                ${totalActual.toLocaleString()} / ${totalPlanned.toLocaleString()}
              </span>
            </div>
            <Progress value={Math.min(overallPercent, 100)} className="h-3" />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-muted-foreground">{overallPercent}% used</span>
              {overallPercent >= 80 && (
                <span className="text-xs text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {overallPercent >= 100 ? "Over budget!" : "Approaching limit"}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Category breakdown */}
        <div className="grid gap-3">
          {selectedCategories.map((cat) => {
            const pct = cat.planned_amount > 0 ? Math.round((cat.actual_amount / cat.planned_amount) * 100) : 0;
            const isOver = pct >= 100;
            const isWarning = pct >= 80 && pct < 100;
            return (
              <Card key={cat.id} className={isOver ? "border-destructive/50" : isWarning ? "border-amber-500/50" : ""}>
                <CardContent className="py-3 px-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-sm">{cat.category_name}</span>
                    <span className="text-sm text-muted-foreground">
                      ${cat.actual_amount.toLocaleString()} / ${cat.planned_amount.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={Math.min(pct, 100)} className={`h-2 ${isOver ? "[&>div]:bg-destructive" : isWarning ? "[&>div]:bg-amber-500" : ""}`} />
                  <p className="text-xs text-muted-foreground mt-1">{pct}% used</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Creation form
  if (isCreating) {
    const total = parseFloat(totalAmount) || 0;
    const allocatedPct = categories.reduce((s, c) => s + c.percent, 0);

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-primary" />
            Create New Budget
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Budget Name</Label>
              <Input value={budgetName} onChange={(e) => setBudgetName(e.target.value)} placeholder="e.g., Q2 2026 Operating Budget" />
            </div>
            <div>
              <Label>Total Budget Amount</Label>
              <Input type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="e.g., 50000" />
            </div>
            <div>
              <Label>Template</Label>
              <Select value={templateId} onValueChange={setTemplateId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(BUDGET_TEMPLATES).map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Period</Label>
              <Select value={periodType} onValueChange={setPeriodType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category allocations */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-base font-semibold">Category Allocations</Label>
              <Badge variant={allocatedPct === 100 ? "default" : "destructive"}>
                {allocatedPct}% allocated
              </Badge>
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {categories.map((cat, i) => (
                <div key={i} className="flex items-center gap-2 p-2 border rounded-md bg-background">
                  <Input
                    value={cat.name}
                    onChange={(e) => {
                      const updated = [...categories];
                      updated[i].name = e.target.value;
                      setCategories(updated);
                    }}
                    className="flex-1 text-sm h-8"
                  />
                  <div className="flex items-center gap-1 w-24">
                    <Input
                      type="number"
                      value={cat.percent}
                      onChange={(e) => {
                        const updated = [...categories];
                        updated[i].percent = parseFloat(e.target.value) || 0;
                        updated[i].amount = Math.round((updated[i].percent / 100) * total * 100) / 100;
                        setCategories(updated);
                      }}
                      className="w-16 text-sm h-8 text-right"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                  <span className="text-sm text-muted-foreground w-24 text-right">
                    ${cat.amount.toLocaleString()}
                  </span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setCategories(categories.filter((_, j) => j !== i))}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => setCategories([...categories, { name: "New Category", percent: 0, amount: 0 }])}
            >
              <Plus className="h-3 w-3 mr-1" /> Add Category
            </Button>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleCreate} disabled={!budgetName.trim() || !total}>
              <PiggyBank className="h-4 w-4 mr-2" /> Create Budget
            </Button>
            <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Budget list view
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-primary" />
            Budget Builder
          </h2>
          <p className="text-sm text-muted-foreground">Create and track budgets with provider-specific templates</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <PiggyBank className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No Budgets Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first budget using templates tailored for your provider type.
            </p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" /> Create First Budget
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {budgets.map((b) => (
            <Card key={b.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => loadBudgetDetail(b.id)}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{b.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(b.period_start), "MMM d")} – {format(new Date(b.period_end), "MMM d, yyyy")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">${Number(b.total_amount).toLocaleString()}</p>
                    <Badge variant="outline" className="capitalize text-xs">{b.period_type}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Click to view breakdown</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 ml-auto text-destructive"
                    onClick={(e) => { e.stopPropagation(); deleteBudget(b.id); }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
