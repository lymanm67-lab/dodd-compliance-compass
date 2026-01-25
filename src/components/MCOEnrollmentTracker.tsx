import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  Edit2, 
  Trash2, 
  Building2,
  FileText,
  Calendar,
  Phone,
  Globe,
  Save
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface MCOEnrollment {
  id: string;
  mcoName: string;
  status: "not_started" | "in_progress" | "pending_review" | "approved" | "denied";
  applicationDate?: string;
  approvalDate?: string;
  expirationDate?: string;
  npiNumber?: string;
  providerNumber?: string;
  notes?: string;
  lastUpdated: string;
}

const mcoOptions = [
  { id: "buckeye", name: "Buckeye Health Plan", color: "bg-orange-500", phone: "1-866-246-4358" },
  { id: "molina", name: "Molina Healthcare of Ohio", color: "bg-blue-600", phone: "1-800-642-4168" },
  { id: "caresource", name: "CareSource", color: "bg-green-600", phone: "1-800-488-0134" },
  { id: "amerihealth", name: "AmeriHealth Caritas Ohio", color: "bg-red-600", phone: "1-833-230-2091" },
  { id: "anthem", name: "Anthem Blue Cross Blue Shield", color: "bg-blue-800", phone: "1-855-364-0974" },
  { id: "unitedhealthcare", name: "UnitedHealthcare Community Plan", color: "bg-orange-600", phone: "1-800-895-2017" },
];

const statusConfig = {
  not_started: { label: "Not Started", color: "bg-slate-500", icon: Clock },
  in_progress: { label: "In Progress", color: "bg-amber-500", icon: Clock },
  pending_review: { label: "Pending Review", color: "bg-blue-500", icon: FileText },
  approved: { label: "Approved", color: "bg-[hsl(var(--traffic-green))]", icon: CheckCircle2 },
  denied: { label: "Denied", color: "bg-[hsl(var(--traffic-red))]", icon: AlertCircle },
};

export function MCOEnrollmentTracker() {
  const [enrollments, setEnrollments] = useLocalStorage<MCOEnrollment[]>("mco-enrollments", []);
  const [editingEnrollment, setEditingEnrollment] = useState<MCOEnrollment | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MCOEnrollment>>({});

  const getProgressPercentage = () => {
    if (enrollments.length === 0) return 0;
    const approved = enrollments.filter(e => e.status === "approved").length;
    return Math.round((approved / mcoOptions.length) * 100);
  };

  const handleSave = () => {
    if (!formData.mcoName) {
      toast.error("Please select an MCO");
      return;
    }

    const now = new Date().toISOString();
    
    if (editingEnrollment) {
      setEnrollments(prev => prev.map(e => 
        e.id === editingEnrollment.id 
          ? { ...e, ...formData, lastUpdated: now }
          : e
      ));
      toast.success("Enrollment updated successfully");
    } else {
      const newEnrollment: MCOEnrollment = {
        id: crypto.randomUUID(),
        mcoName: formData.mcoName,
        status: formData.status || "not_started",
        applicationDate: formData.applicationDate,
        approvalDate: formData.approvalDate,
        expirationDate: formData.expirationDate,
        npiNumber: formData.npiNumber,
        providerNumber: formData.providerNumber,
        notes: formData.notes,
        lastUpdated: now,
      };
      setEnrollments(prev => [...prev, newEnrollment]);
      toast.success("Enrollment added successfully");
    }

    setIsDialogOpen(false);
    setEditingEnrollment(null);
    setFormData({});
  };

  const handleDelete = (id: string) => {
    setEnrollments(prev => prev.filter(e => e.id !== id));
    toast.success("Enrollment removed");
  };

  const openEditDialog = (enrollment: MCOEnrollment) => {
    setEditingEnrollment(enrollment);
    setFormData(enrollment);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingEnrollment(null);
    setFormData({ status: "not_started" });
    setIsDialogOpen(true);
  };

  const getMCOInfo = (name: string) => {
    return mcoOptions.find(m => m.name === name);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              MCO Enrollment Tracker
            </CardTitle>
            <CardDescription>
              Track your credentialing status with Ohio Managed Care Organizations
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add MCO
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingEnrollment ? "Edit Enrollment" : "Add MCO Enrollment"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>MCO Name *</Label>
                  <Select 
                    value={formData.mcoName || ""} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, mcoName: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select MCO" />
                    </SelectTrigger>
                    <SelectContent>
                      {mcoOptions.map(mco => (
                        <SelectItem key={mco.id} value={mco.name}>
                          {mco.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select 
                    value={formData.status || "not_started"} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, status: v as MCOEnrollment["status"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Application Date</Label>
                    <Input 
                      type="date" 
                      value={formData.applicationDate || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, applicationDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Approval Date</Label>
                    <Input 
                      type="date" 
                      value={formData.approvalDate || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, approvalDate: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Expiration Date</Label>
                  <Input 
                    type="date" 
                    value={formData.expirationDate || ""} 
                    onChange={(e) => setFormData(prev => ({ ...prev, expirationDate: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>NPI Number</Label>
                    <Input 
                      value={formData.npiNumber || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, npiNumber: e.target.value }))}
                      placeholder="10-digit NPI"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Provider Number</Label>
                    <Input 
                      value={formData.providerNumber || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, providerNumber: e.target.value }))}
                      placeholder="MCO Provider ID"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea 
                    value={formData.notes || ""} 
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add any notes about this enrollment..."
                    rows={3}
                  />
                </div>

                <Button onClick={handleSave} className="w-full gap-2">
                  <Save className="h-4 w-4" />
                  {editingEnrollment ? "Update Enrollment" : "Save Enrollment"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Progress Overview */}
        <div className="mb-6 p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Credentialing Progress</span>
            <span className="text-sm text-muted-foreground">
              {enrollments.filter(e => e.status === "approved").length} of {mcoOptions.length} MCOs
            </span>
          </div>
          <Progress value={getProgressPercentage()} className="h-2" />
          <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[hsl(var(--traffic-green))]" />
              Approved: {enrollments.filter(e => e.status === "approved").length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              In Progress: {enrollments.filter(e => e.status === "in_progress" || e.status === "pending_review").length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              Not Started: {mcoOptions.length - enrollments.length}
            </span>
          </div>
        </div>

        {/* Enrollment Cards */}
        {enrollments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No MCO enrollments tracked yet.</p>
            <p className="text-sm">Click "Add MCO" to start tracking your credentialing progress.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {enrollments.map((enrollment) => {
              const statusInfo = statusConfig[enrollment.status];
              const StatusIcon = statusInfo.icon;
              const mcoInfo = getMCOInfo(enrollment.mcoName);

              return (
                <div 
                  key={enrollment.id} 
                  className="flex items-center gap-4 p-4 rounded-lg border bg-background hover:bg-muted/50 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-lg ${mcoInfo?.color || 'bg-primary'} flex items-center justify-center text-white text-lg`}>
                    {enrollment.mcoName.charAt(0)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium truncate">{enrollment.mcoName}</h4>
                      <Badge className={`${statusInfo.color} text-white text-xs`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {enrollment.providerNumber && (
                        <span>Provider #: {enrollment.providerNumber}</span>
                      )}
                      {enrollment.applicationDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Applied: {new Date(enrollment.applicationDate).toLocaleDateString()}
                        </span>
                      )}
                      {enrollment.expirationDate && (
                        <span className="flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Expires: {new Date(enrollment.expirationDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {mcoInfo?.phone && (
                      <Button variant="ghost" size="icon" asChild className="h-8 w-8">
                        <a href={`tel:${mcoInfo.phone}`}>
                          <Phone className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => openEditDialog(enrollment)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(enrollment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Add Suggestions */}
        {enrollments.length < mcoOptions.length && (
          <div className="mt-6 pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-3">MCOs not yet tracked:</p>
            <div className="flex flex-wrap gap-2">
              {mcoOptions
                .filter(mco => !enrollments.some(e => e.mcoName === mco.name))
                .map(mco => (
                  <Button
                    key={mco.id}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => {
                      setFormData({ mcoName: mco.name, status: "not_started" });
                      setEditingEnrollment(null);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Plus className="h-3 w-3" />
                    {mco.name}
                  </Button>
                ))
              }
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
