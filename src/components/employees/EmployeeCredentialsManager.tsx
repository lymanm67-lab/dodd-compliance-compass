import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Award,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { format, differenceInDays, parseISO } from "date-fns";
import {
  useEmployeeCredentials,
  CREDENTIAL_TYPES,
  CREDENTIAL_STATUSES,
  EmployeeCredential,
} from "@/hooks/useEmployeeCredentials";
import { InlineLoadingState } from "@/components/common/AuthLoadingState";

interface Props {
  employeeProfileId?: string;
}

const emptyForm = {
  credential_type: "cpr",
  credential_name: "",
  credential_number: "",
  issuing_authority: "",
  issue_date: "",
  expiration_date: "",
  status: "active",
  notes: "",
};

function expiryBadge(expirationDate: string | null, status: string) {
  if (!expirationDate) return null;
  const days = differenceInDays(parseISO(expirationDate), new Date());
  if (status === "expired" || days < 0) {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="h-3 w-3" /> Expired
      </Badge>
    );
  }
  if (days <= 30) {
    return (
      <Badge className="gap-1 bg-red-100 text-red-800 hover:bg-red-100">
        <AlertTriangle className="h-3 w-3" /> {days}d
      </Badge>
    );
  }
  if (days <= 90) {
    return (
      <Badge className="gap-1 bg-amber-100 text-amber-800 hover:bg-amber-100">
        <Clock className="h-3 w-3" /> {days}d
      </Badge>
    );
  }
  return (
    <Badge className="gap-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
      <CheckCircle2 className="h-3 w-3" /> OK
    </Badge>
  );
}

export function EmployeeCredentialsManager({ employeeProfileId }: Props) {
  const {
    credentials,
    isLoading,
    stats,
    addCredential,
    updateCredential,
    deleteCredential,
  } = useEmployeeCredentials(employeeProfileId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeCredential | null>(null);
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (c: EmployeeCredential) => {
    setEditing(c);
    setForm({
      credential_type: c.credential_type,
      credential_name: c.credential_name,
      credential_number: c.credential_number ?? "",
      issuing_authority: c.issuing_authority ?? "",
      issue_date: c.issue_date ?? "",
      expiration_date: c.expiration_date ?? "",
      status: c.status,
      notes: c.notes ?? "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.credential_name.trim()) return;
    const payload = {
      employee_profile_id: employeeProfileId ?? null,
      credential_type: form.credential_type,
      credential_name: form.credential_name.trim(),
      credential_number: form.credential_number.trim() || null,
      issuing_authority: form.issuing_authority.trim() || null,
      issue_date: form.issue_date || null,
      expiration_date: form.expiration_date || null,
      status: form.status,
      notes: form.notes.trim() || null,
      document_path: null,
    };
    try {
      if (editing) {
        await updateCredential.mutateAsync({ id: editing.id, ...payload });
      } else {
        await addCredential.mutateAsync(payload);
      }
      setDialogOpen(false);
    } catch {
      /* toast handled in hook */
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <ShieldCheck className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Expiring ≤30d</p>
                <p className="text-2xl font-bold text-red-600">{stats.expiringSoon}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-gray-700">{stats.expired}</p>
              </div>
              <Clock className="h-8 w-8 text-gray-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Credentials & Certifications
            </CardTitle>
            <CardDescription>
              Track CPR, background checks, licenses, and expirations
            </CardDescription>
          </div>
          <Button onClick={openAdd} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add Credential
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <InlineLoadingState message="Loading credentials" />
          ) : credentials.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShieldCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No credentials tracked yet</p>
              <p className="text-sm">
                Add CPR, background checks, licenses, and other certifications to get expiry
                alerts.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Credential</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Issuer</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {credentials.map((c) => {
                    const typeLabel =
                      CREDENTIAL_TYPES.find((t) => t.id === c.credential_type)?.label ??
                      c.credential_type;
                    const statusMeta = CREDENTIAL_STATUSES.find((s) => s.id === c.status);
                    return (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="font-medium">{c.credential_name}</div>
                          {c.credential_number && (
                            <div className="text-xs text-muted-foreground">
                              #{c.credential_number}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{typeLabel}</span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {c.issuing_authority ?? "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-sm">
                              {c.expiration_date
                                ? format(parseISO(c.expiration_date), "MMM d, yyyy")
                                : "—"}
                            </span>
                            {expiryBadge(c.expiration_date, c.status)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusMeta?.color}>{statusMeta?.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(c)}
                            aria-label="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Delete "${c.credential_name}"?`))
                                deleteCredential.mutate(c.id);
                            }}
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Credential" : "Add Credential"}</DialogTitle>
            <DialogDescription>
              Track certifications and licenses with expiration alerts.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <Select
                  value={form.credential_type}
                  onValueChange={(v) => setForm({ ...form, credential_type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CREDENTIAL_TYPES.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm({ ...form, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CREDENTIAL_STATUSES.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Name *</Label>
              <Input
                value={form.credential_name}
                onChange={(e) => setForm({ ...form, credential_name: e.target.value })}
                placeholder="e.g. AHA BLS for Healthcare Providers"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Number / ID</Label>
                <Input
                  value={form.credential_number}
                  onChange={(e) => setForm({ ...form, credential_number: e.target.value })}
                />
              </div>
              <div>
                <Label>Issuing Authority</Label>
                <Input
                  value={form.issuing_authority}
                  onChange={(e) => setForm({ ...form, issuing_authority: e.target.value })}
                  placeholder="e.g. American Heart Association"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Issue Date</Label>
                <Input
                  type="date"
                  value={form.issue_date}
                  onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Expiration Date</Label>
                <Input
                  type="date"
                  value={form.expiration_date}
                  onChange={(e) => setForm({ ...form, expiration_date: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                !form.credential_name.trim() ||
                addCredential.isPending ||
                updateCredential.isPending
              }
            >
              {editing ? "Save Changes" : "Add Credential"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
