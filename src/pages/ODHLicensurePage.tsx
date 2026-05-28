import { useState } from "react";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { 
  FileCheck, 
  Plus, 
  ExternalLink, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2,
  Clock,
  Building2,
  Upload,
  BellRing
} from "lucide-react";
import { useODHLicenses, ODHLicense } from "@/hooks/useODHLicenses";
import { format, differenceInDays } from "date-fns";
import { ODHODJFSEducation } from "@/components/compliance/ODHODJFSEducation";
import { DEMO_ODH_LICENSES } from "@/data/odhOdjfsDemoData";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const LICENSE_STATUSES = [
  { id: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { id: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  { id: 'expired', label: 'Expired', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
  { id: 'suspended', label: 'Suspended', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  { id: 'revoked', label: 'Revoked', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
];

export default function ODHLicensurePage() {
  const { liveMode } = useLiveMode("livedemo:odh-licensure");
  const { licenses, isLoading, stats, addLicense, updateLicense, checkRenewals, licenseTypes } = useODHLicenses();
  const { isDemoMode } = useDemo();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    license_type: '',
    license_number: '',
    business_name: '',
    license_status: 'pending',
    issue_date: '',
    expiration_date: '',
    notes: '',
  });

  const handleAddLicense = () => {
    addLicense.mutate({
      ...formData,
      license_number: formData.license_number || null,
      issue_date: formData.issue_date || null,
      expiration_date: formData.expiration_date || null,
      notes: formData.notes || null,
      renewal_due_date: null,
      application_date: null,
      last_inspection_date: null,
      next_inspection_due: null,
      odh_portal_url: null,
      document_path: null,
    }, {
      onSuccess: () => {
        setIsAddDialogOpen(false);
        setFormData({
          license_type: '',
          license_number: '',
          business_name: '',
          license_status: 'pending',
          issue_date: '',
          expiration_date: '',
          notes: '',
        });
      },
    });
  };

  const getExpirationBadge = (license: ODHLicense) => {
    if (!license.expiration_date) return null;
    const daysUntil = differenceInDays(new Date(license.expiration_date), new Date());
    
    if (daysUntil < 0) {
      return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" /> Expired</Badge>;
    } else if (daysUntil <= 30) {
      return <Badge className="bg-red-100 text-red-800"><Clock className="h-3 w-3 mr-1" /> {daysUntil} days</Badge>;
    } else if (daysUntil <= 90) {
      return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" /> {daysUntil} days</Badge>;
    }
    return <Badge variant="outline"><Calendar className="h-3 w-3 mr-1" /> {daysUntil} days</Badge>;
  };

  return (
    <>
      <SEOHead
        title="ODH Licensure Tracking | FocusOS"
        description="Track Ohio Department of Health home health agency licenses, renewals, and compliance"
      />
      
      <div className="container max-w-6xl py-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              ODH Licensure Tracking
            </h1>
            <p className="text-muted-foreground">
              Track Ohio Department of Health home health licenses and renewals
            </p>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => checkRenewals.mutate()}
              disabled={checkRenewals.isPending || licenses.length === 0}
            >
              <BellRing className="h-4 w-4 mr-2" />
              {checkRenewals.isPending ? 'Checking…' : 'Check Renewals'}
            </Button>
            <Button variant="outline" asChild>
              <a href="https://odh.ohio.gov/know-our-programs/health-care-facility-regulation/home-health-hospice" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                ODH Portal
              </a>
            </Button>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add License
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add ODH License</DialogTitle>
                  <DialogDescription>
                    Track a new Ohio Department of Health license
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>License Type</Label>
                    <Select
                      value={formData.license_type}
                      onValueChange={(v) => setFormData({ ...formData, license_type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select license type" />
                      </SelectTrigger>
                      <SelectContent>
                        {licenseTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Business Name</Label>
                    <Input
                      value={formData.business_name}
                      onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                      placeholder="Your agency name"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>License Number</Label>
                      <Input
                        value={formData.license_number}
                        onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                        placeholder="HHA-XXXX"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={formData.license_status}
                        onValueChange={(v) => setFormData({ ...formData, license_status: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LICENSE_STATUSES.map((status) => (
                            <SelectItem key={status.id} value={status.id}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Issue Date</Label>
                      <Input
                        type="date"
                        value={formData.issue_date}
                        onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Expiration Date</Label>
                      <Input
                        type="date"
                        value={formData.expiration_date}
                        onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Additional notes..."
                      rows={3}
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddLicense} disabled={!formData.license_type || !formData.business_name}>
                    Add License
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample ODH licenses and renewal tracking"
          className="mb-6"
        />

        {/* Stats Cards */}
        {(() => {
          const displayStats = isDemoMode ? {
            total: DEMO_ODH_LICENSES.length,
            active: DEMO_ODH_LICENSES.filter(l => l.license_status === 'active').length,
            expiringSoon: DEMO_ODH_LICENSES.filter(l => {
              if (!l.expiration_date) return false;
              const daysUntil = differenceInDays(new Date(l.expiration_date), new Date());
              return daysUntil <= 90 && daysUntil > 0;
            }).length,
            expired: DEMO_ODH_LICENSES.filter(l => l.license_status === 'expired').length,
          } : stats;
          
          return (
            <div className="grid gap-4 sm:grid-cols-4">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:odh-licensure" />
      </div>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileCheck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{displayStats.total}</p>
                      <p className="text-sm text-foreground">Total Licenses</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{displayStats.active}</p>
                      <p className="text-sm text-foreground">Active</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{displayStats.expiringSoon}</p>
                      <p className="text-sm text-foreground">Expiring Soon</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{displayStats.expired}</p>
                      <p className="text-sm text-foreground">Expired</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })()}

        {/* Licenses List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Licenses</CardTitle>
            <CardDescription>
              Track all ODH licenses for your home health operations
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(() => {
              const displayLicenses = isDemoMode ? DEMO_ODH_LICENSES as any[] : licenses;
              
              if (isLoading && !isDemoMode) {
                return <InlineLoadingState message="Loading licenses..." />;
              }
              
              if (displayLicenses.length === 0) {
                return (
                  <div className="text-center py-12">
                    <FileCheck className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="font-medium mb-1">No licenses tracked yet</h3>
                    <p className="text-sm text-foreground mb-4">
                      Add your ODH home health licenses to track renewals and compliance
                    </p>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First License
                    </Button>
                  </div>
                );
              }
              
              return (
                <div className="space-y-3">
                  {displayLicenses.map((license) => {
                  const statusConfig = LICENSE_STATUSES.find(s => s.id === license.license_status);
                  const typeConfig = licenseTypes.find(t => t.id === license.license_type);
                  
                  return (
                    <div
                      key={license.id}
                      className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileCheck className="h-5 w-5 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="font-medium">{license.business_name}</h4>
                          {statusConfig && (
                            <Badge className={statusConfig.color}>
                              {statusConfig.label}
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-foreground mb-2">
                          {typeConfig?.name || license.license_type}
                          {license.license_number && ` • ${license.license_number}`}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm">
                          {license.issue_date && (
                            <span className="text-muted-foreground">
                              Issued: {format(new Date(license.issue_date), 'MMM d, yyyy')}
                            </span>
                          )}
                          {license.expiration_date && (
                            <span className="text-muted-foreground">
                              Expires: {format(new Date(license.expiration_date), 'MMM d, yyyy')}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 shrink-0">
                        {getExpirationBadge(license)}
                        <Button variant="ghost" size="sm">
                          <Upload className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* ODH Resources */}
        <Card>
          <CardHeader>
            <CardTitle>ODH Resources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href="https://odh.ohio.gov/know-our-programs/health-care-facility-regulation/home-health-hospice"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">Home Health & Hospice Licensing</p>
                  <p className="text-xs text-muted-foreground">ODH licensing portal</p>
                </div>
              </a>
              
              <a
                href="https://gateway.ohio.gov/wps/portal/gov/odh/know-our-programs/health-care-facility-regulation"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">License Renewal Portal</p>
                  <p className="text-xs text-muted-foreground">Ohio eLicense system</p>
                </div>
              </a>
              
              <a
                href="https://odh.ohio.gov/know-our-programs/ohio-home-care-program"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">Ohio Home Care Program</p>
                  <p className="text-xs text-muted-foreground">PASSPORT & PACE information</p>
                </div>
              </a>
              
              <a
                href="https://codes.ohio.gov/ohio-administrative-code/chapter-3701-56"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">OAC 3701-56 Regulations</p>
                  <p className="text-xs text-muted-foreground">Home health agency rules</p>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Education & Scenarios */}
        <ODHODJFSEducation />
      </div>
    </>
  );
}
