import { useState } from "react";
import { usePerformanceReviews, REVIEW_TYPES, REVIEW_STATUSES } from "@/hooks/usePerformanceReviews";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Plus, Trash2, Star } from "lucide-react";
import { format } from "date-fns";

export function PerformanceReviewsManager() {
  const { reviews, isLoading, addReview, deleteReview } = usePerformanceReviews();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    review_period_start: "", review_period_end: "", review_type: "annual",
    reviewer_name: "", overall_rating: 4, strengths: "",
    areas_for_improvement: "", goals: "", employee_comments: "", status: "draft",
  });

  if (isLoading) return <InlineLoadingState message="Loading reviews..." />;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">Performance Reviews</CardTitle>
          <CardDescription>Track annual, quarterly, and milestone performance reviews</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-3 w-3 mr-1" />New Review</Button></DialogTrigger>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>New Performance Review</DialogTitle></DialogHeader>
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Type</Label>
                  <Select value={f.review_type} onValueChange={(v) => setF({ ...f, review_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{REVIEW_TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Status</Label>
                  <Select value={f.status} onValueChange={(v) => setF({ ...f, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{REVIEW_STATUSES.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Period Start</Label><Input type="date" value={f.review_period_start} onChange={(e) => setF({ ...f, review_period_start: e.target.value })} /></div>
                <div><Label>Period End</Label><Input type="date" value={f.review_period_end} onChange={(e) => setF({ ...f, review_period_end: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Reviewer Name</Label><Input value={f.reviewer_name} onChange={(e) => setF({ ...f, reviewer_name: e.target.value })} /></div>
                <div><Label>Rating (1–5)</Label><Input type="number" min={1} max={5} value={f.overall_rating} onChange={(e) => setF({ ...f, overall_rating: +e.target.value })} /></div>
              </div>
              <div><Label>Strengths</Label><Textarea rows={2} value={f.strengths} onChange={(e) => setF({ ...f, strengths: e.target.value })} /></div>
              <div><Label>Areas for Improvement</Label><Textarea rows={2} value={f.areas_for_improvement} onChange={(e) => setF({ ...f, areas_for_improvement: e.target.value })} /></div>
              <div><Label>Goals</Label><Textarea rows={2} value={f.goals} onChange={(e) => setF({ ...f, goals: e.target.value })} /></div>
              <div><Label>Employee Comments</Label><Textarea rows={2} value={f.employee_comments} onChange={(e) => setF({ ...f, employee_comments: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <Button disabled={!f.review_period_start || !f.review_period_end || addReview.isPending}
                onClick={() => addReview.mutate({
                  ...f,
                  reviewer_name: f.reviewer_name || null,
                  strengths: f.strengths || null,
                  areas_for_improvement: f.areas_for_improvement || null,
                  goals: f.goals || null,
                  employee_comments: f.employee_comments || null,
                }, { onSuccess: () => setOpen(false) })}>Save Review</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews yet.</p>
        ) : (
          <div className="space-y-2">
            {reviews.map((r: any) => (
              <div key={r.id} className="p-3 rounded-lg border bg-card">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium text-sm flex items-center gap-2">
                      {REVIEW_TYPES.find(t => t.id === r.review_type)?.label || r.review_type}
                      {r.overall_rating && (
                        <span className="inline-flex items-center gap-0.5 text-amber-600">
                          {Array.from({ length: r.overall_rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(r.review_period_start), "MMM d, yyyy")} – {format(new Date(r.review_period_end), "MMM d, yyyy")}
                      {r.reviewer_name && ` • by ${r.reviewer_name}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{REVIEW_STATUSES.find(s => s.id === r.status)?.label || r.status}</Badge>
                    <Button size="sm" variant="ghost" onClick={() => deleteReview.mutate(r.id)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
                {r.strengths && <p className="text-xs"><span className="font-medium">Strengths:</span> {r.strengths}</p>}
                {r.areas_for_improvement && <p className="text-xs mt-1"><span className="font-medium">Improve:</span> {r.areas_for_improvement}</p>}
                {r.goals && <p className="text-xs mt-1"><span className="font-medium">Goals:</span> {r.goals}</p>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
