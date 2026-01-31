import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAccountabilityPartners } from "@/hooks/useAccountabilityPartners";
import { useIWillCommitments } from "@/hooks/useIWillCommitments";
import { useAuth } from "@/hooks/useAuth";
import { Users, UserPlus, Mail, Trash2, Link2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function AccountabilityPartners() {
  const { user } = useAuth();
  const { partners, loading, addPartner, removePartner } = useAccountabilityPartners();
  const { activeCommitments } = useIWillCommitments();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    partner_name: "",
    partner_email: "",
    commitment_id: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!formData.partner_name || !formData.partner_email) return;
    
    setSaving(true);
    await addPartner({
      partner_name: formData.partner_name,
      partner_email: formData.partner_email,
      commitment_id: formData.commitment_id || undefined,
    });
    setFormData({ partner_name: "", partner_email: "", commitment_id: "" });
    setDialogOpen(false);
    setSaving(false);
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Sign In Required</h3>
          <p className="text-muted-foreground">
            Sign in to add accountability partners.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-traffic-green/10 text-traffic-green border-traffic-green";
      case "pending":
        return "bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Accountability Partners
            </CardTitle>
            <CardDescription>
              Share your commitments with trusted colleagues for mutual support
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <UserPlus className="h-4 w-4" />
                Add Partner
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Accountability Partner</DialogTitle>
                <DialogDescription>
                  Invite a colleague to hold you accountable for your commitments.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Partner Name</Label>
                  <Input
                    value={formData.partner_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, partner_name: e.target.value }))
                    }
                    placeholder="Sarah Johnson"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    value={formData.partner_email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, partner_email: e.target.value }))
                    }
                    placeholder="sarah@example.com"
                  />
                </div>
                {activeCommitments.length > 0 && (
                  <div className="space-y-2">
                    <Label>Link to Commitment (Optional)</Label>
                    <Select
                      value={formData.commitment_id}
                      onValueChange={(v) =>
                        setFormData((prev) => ({ ...prev, commitment_id: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a commitment..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No specific commitment</SelectItem>
                        {activeCommitments.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.intent.slice(0, 50)}...
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.partner_name || !formData.partner_email || saving}
                >
                  {saving ? "Adding..." : "Add Partner"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : partners.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              No accountability partners yet. Add someone to help keep you on track!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {partners.map((partner) => {
              const linkedCommitment = activeCommitments.find(
                (c) => c.id === partner.commitment_id
              );
              return (
                <div
                  key={partner.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {partner.partner_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{partner.partner_name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {partner.partner_email}
                      </div>
                      {linkedCommitment && (
                        <div className="flex items-center gap-1 text-xs text-primary mt-1">
                          <Link2 className="h-3 w-3" />
                          {linkedCommitment.intent.slice(0, 30)}...
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn("capitalize", getStatusColor(partner.status))}
                    >
                      {partner.status === "active" && (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      )}
                      {partner.status}
                    </Badge>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => removePartner(partner.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Remove Partner</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
