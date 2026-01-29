import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { PageTourHeader } from "@/components/PageTourHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StaffList } from "@/components/certifications/StaffList";
import { AddStaffDialog, StaffFormData } from "@/components/certifications/AddStaffDialog";
import { CertificationCard } from "@/components/certifications/CertificationCard";
import { AddCertificationDialog, CertificationFormData } from "@/components/certifications/AddCertificationDialog";
import { CertificationDashboard } from "@/components/certifications/CertificationDashboard";
import { BulkStaffImport } from "@/components/certifications/BulkStaffImport";
import { BulkCertificationImport } from "@/components/certifications/BulkCertificationImport";
import { TrainingExpirationAlerts } from "@/components/certifications/TrainingExpirationAlerts";
import { CertificationReportPDF } from "@/components/certifications/CertificationReportPDF";
import { StaffIDBadge } from "@/components/certifications/StaffIDBadge";
import { WeeklyReportScheduler } from "@/components/certifications/WeeklyReportScheduler";
import { ExpirationNotificationToggle } from "@/components/ExpirationNotificationToggle";
import { useAgencyAuth } from "@/hooks/useAgencyAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useDemo, demoCertificationTypes, demoStaffCertifications, demoStaffMembers } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { StatsGridSkeleton, ListSkeleton, TabsSkeleton } from "@/components/LoadingSkeletons";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { 
  Loader2, 
  Shield, 
  LogOut,
  LayoutDashboard,
  Users,
  Award,
  ArrowLeft,
  FlaskConical,
  Sparkles,
  Bell,
  RefreshCw,
} from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

interface StaffMember {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  hire_date: string | null;
  status: string;
  notes: string | null;
}

interface CertificationType {
  id: string;
  name: string;
  description: string | null;
  validity_months: number;
  is_required: boolean;
}

interface Certification {
  id: string;
  staff_id: string;
  certification_type_id: string;
  issue_date: string;
  expiration_date: string;
  certificate_number: string | null;
  issuing_organization: string | null;
}

export default function CertificationTrackerPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAgencyAuth();
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  
  const [loading, setLoading] = useState(true);
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  const [realStaff, setRealStaff] = useState<StaffMember[]>([]);
  const [realCertificationTypes, setRealCertificationTypes] = useState<CertificationType[]>([]);
  const [realCertifications, setRealCertifications] = useState<Certification[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [showAddCert, setShowAddCert] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [preselectedCertType, setPreselectedCertType] = useState<string | undefined>();

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      setShowDemoGlow(true);
      setTimeout(() => setShowDemoGlow(false), 3000);
    } else {
      disableDemoMode();
    }
  };

  // Force refresh demo data by regenerating timestamps
  const [demoDataKey, setDemoDataKey] = useState(0);
  
  const refreshDemoData = () => {
    setDemoDataKey(prev => prev + 1);
    toast.success("Demo data refreshed with new timestamps");
  };

  // Use demo data when in demo mode and showCertifications is enabled
  // Always prefer demo data in demo mode, regardless of real data
  const staff = useMemo(() => {
    if (isDemoMode && settings.showCertifications) {
      return demoStaffMembers.map(s => ({
        id: s.id,
        user_id: "demo-user",
        first_name: s.name.split(" ")[0],
        last_name: s.name.split(" ").slice(1).join(" "),
        email: `${s.name.toLowerCase().replace(" ", ".")}@agency.com`,
        phone: null,
        position: s.role,
        hire_date: s.hireDate,
        status: "active",
        notes: null,
      })) as StaffMember[];
    }
    return realStaff;
  }, [isDemoMode, settings.showCertifications, realStaff, demoDataKey]);

  const certificationTypes = useMemo(() => {
    if (isDemoMode && settings.showCertifications) {
      return demoCertificationTypes as CertificationType[];
    }
    return realCertificationTypes;
  }, [isDemoMode, settings.showCertifications, realCertificationTypes, demoDataKey]);

  const certifications = useMemo(() => {
    if (isDemoMode && settings.showCertifications) {
      return demoStaffCertifications as Certification[];
    }
    return realCertifications;
  }, [isDemoMode, settings.showCertifications, realCertifications, demoDataKey]);

  useEffect(() => {
    if (!authLoading && !user && !isDemoMode) {
      navigate("/agency-auth");
    }
  }, [user, authLoading, navigate, isDemoMode]);

  useEffect(() => {
    if (user) {
      fetchData();
    } else if (isDemoMode) {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [staffRes, typesRes, certsRes] = await Promise.all([
        supabase.from("staff_members").select("*").order("last_name"),
        supabase.from("certification_types").select("*").order("name"),
        supabase.from("staff_certifications").select("*"),
      ]);

      if (staffRes.error) throw staffRes.error;
      if (typesRes.error) throw typesRes.error;
      if (certsRes.error) throw certsRes.error;

      setRealStaff(staffRes.data || []);
      setRealCertificationTypes(typesRes.data || []);
      setRealCertifications(certsRes.data || []);
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const staffWithStatus = useMemo(() => {
    return staff.map(member => {
      const memberCerts = certifications.filter(c => c.staff_id === member.id);
      let expiredCount = 0;
      let expiringCount = 0;
      let nextExpiration: string | null = null;
      
      memberCerts.forEach(cert => {
        const expDate = new Date(cert.expiration_date);
        const daysUntil = differenceInDays(expDate, new Date());
        if (isPast(expDate)) expiredCount++;
        else if (daysUntil <= 60) {
          expiringCount++;
          // Track the earliest expiring certification
          if (!nextExpiration || cert.expiration_date < nextExpiration) {
            nextExpiration = cert.expiration_date;
          }
        }
      });

      let certificationStatus: "good" | "warning" | "expired" | "none" = "none";
      if (memberCerts.length > 0) {
        if (expiredCount > 0) certificationStatus = "expired";
        else if (expiringCount > 0) certificationStatus = "warning";
        else certificationStatus = "good";
      }

      return { ...member, certificationStatus, expiredCount, expiringCount, nextExpiration };
    });
  }, [staff, certifications]);

  const dashboardStats = useMemo(() => {
    const today = new Date();
    let validCount = 0;
    let expiringCount = 0;
    let expiredCount = 0;

    certifications.forEach(cert => {
      const expDate = new Date(cert.expiration_date);
      const daysUntil = differenceInDays(expDate, today);
      
      if (isPast(expDate)) {
        expiredCount++;
      } else if (daysUntil <= 60) {
        expiringCount++;
        validCount++; // Still valid but expiring
      } else {
        validCount++;
      }
    });

    const total = certifications.length || 1;
    const complianceRate = ((validCount) / total) * 100;

    return {
      totalStaff: staff.length,
      totalCertifications: certifications.length,
      validCertifications: validCount,
      expiringCertifications: expiringCount,
      expiredCertifications: expiredCount,
      complianceRate: Math.min(complianceRate, 100),
    };
  }, [staff, certifications]);

  const expiringItems = useMemo(() => {
    const today = new Date();
    const items: Array<{
      staffName: string;
      certificationName: string;
      expirationDate: string;
      daysRemaining: number;
    }> = [];

    certifications.forEach(cert => {
      const expDate = new Date(cert.expiration_date);
      const daysRemaining = differenceInDays(expDate, today);
      
      if (daysRemaining > 0 && daysRemaining <= 60) {
        const staffMember = staff.find(s => s.id === cert.staff_id);
        const certType = certificationTypes.find(ct => ct.id === cert.certification_type_id);
        
        if (staffMember && certType) {
          items.push({
            staffName: `${staffMember.first_name} ${staffMember.last_name}`,
            certificationName: certType.name,
            expirationDate: cert.expiration_date,
            daysRemaining,
          });
        }
      }
    });

    return items.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [certifications, staff, certificationTypes]);

  const handleAddStaff = async (data: StaffFormData) => {
    if (!user) return;

    const { error } = await supabase.from("staff_members").insert({
      user_id: user.id,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email || null,
      phone: data.phone || null,
      position: data.position || null,
      hire_date: data.hire_date ? format(data.hire_date, "yyyy-MM-dd") : null,
      status: data.status,
    });

    if (error) {
      toast.error("Failed to add staff member");
      throw error;
    }

    toast.success("Staff member added!");
    fetchData();
  };

  const handleUpdateStaff = async (data: StaffFormData) => {
    if (!editingStaff) return;

    const { error } = await supabase.from("staff_members")
      .update({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email || null,
        phone: data.phone || null,
        position: data.position || null,
        hire_date: data.hire_date ? format(data.hire_date, "yyyy-MM-dd") : null,
        status: data.status,
      })
      .eq("id", editingStaff.id);

    if (error) {
      toast.error("Failed to update staff member");
      throw error;
    }

    toast.success("Staff member updated!");
    setEditingStaff(null);
    fetchData();
  };

  const handleDeleteStaff = async (staffId: string) => {
    if (!confirm("Are you sure? This will also delete all their certifications.")) return;

    const { error } = await supabase.from("staff_members").delete().eq("id", staffId);

    if (error) {
      toast.error("Failed to delete staff member");
      return;
    }

    toast.success("Staff member deleted");
    if (selectedStaff?.id === staffId) setSelectedStaff(null);
    fetchData();
  };

  const handleAddCertification = async (data: CertificationFormData) => {
    if (!selectedStaff || !data.issue_date || !data.expiration_date) return;

    const { error } = await supabase.from("staff_certifications").insert({
      staff_id: selectedStaff.id,
      certification_type_id: data.certification_type_id,
      issue_date: format(data.issue_date, "yyyy-MM-dd"),
      expiration_date: format(data.expiration_date, "yyyy-MM-dd"),
      certificate_number: data.certificate_number || null,
      issuing_organization: data.issuing_organization || null,
    });

    if (error) {
      if (error.code === "23505") {
        toast.error("This certification already exists for this staff member");
      } else {
        toast.error("Failed to add certification");
      }
      throw error;
    }

    toast.success("Certification added!");
    setPreselectedCertType(undefined);
    fetchData();
  };

  const handleUpdateCertification = async (data: CertificationFormData) => {
    if (!editingCert || !data.issue_date || !data.expiration_date) return;

    const { error } = await supabase.from("staff_certifications")
      .update({
        issue_date: format(data.issue_date, "yyyy-MM-dd"),
        expiration_date: format(data.expiration_date, "yyyy-MM-dd"),
        certificate_number: data.certificate_number || null,
        issuing_organization: data.issuing_organization || null,
      })
      .eq("id", editingCert.id);

    if (error) {
      toast.error("Failed to update certification");
      throw error;
    }

    toast.success("Certification updated!");
    setEditingCert(null);
    fetchData();
  };

  const handleDeleteCertification = async (certId: string) => {
    if (!confirm("Are you sure you want to delete this certification?")) return;

    const { error } = await supabase.from("staff_certifications").delete().eq("id", certId);

    if (error) {
      toast.error("Failed to delete certification");
      return;
    }

    toast.success("Certification deleted");
    fetchData();
  };

  const selectedStaffCertifications = useMemo(() => {
    if (!selectedStaff) return [];
    return certifications.filter(c => c.staff_id === selectedStaff.id);
  }, [selectedStaff, certifications]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-7xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
              <div>
                <div className="h-8 w-64 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-48 bg-muted animate-pulse rounded" />
              </div>
            </div>
            <StatsGridSkeleton count={4} />
            <TabsSkeleton tabCount={3} />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user && !isDemoMode) return null;

  return (
    <div className={`min-h-screen flex flex-col bg-background overflow-x-hidden transition-all duration-1000 ${showDemoGlow ? 'animate-demo-glow' : ''}`}>
      <PageSEOConfig page="certifications" />
      <Header />
      
      <main className="flex-grow py-8 px-4 w-full overflow-x-hidden">
        <div className="container mx-auto max-w-7xl w-full overflow-hidden">
          {/* Navigation & Tour Header */}
          <PageTourHeader routePath="/certifications" />
          {/* Demo Mode Toggle */}
          <div className={`mb-6 p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-500 w-full ${
            isDemoMode 
              ? showDemoGlow 
                ? 'bg-gold/20 border-gold shadow-[0_0_30px_hsl(var(--gold-400)/0.4)] animate-pulse' 
                : 'bg-gold/10 border-gold/30'
              : 'bg-muted/30 border-border'
          }`}>
            <div className="flex items-center gap-2">
              {isDemoMode ? (
                <>
                  <Sparkles className={`h-5 w-5 text-gold ${showDemoGlow ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium text-gold">
                    {showDemoGlow ? 'Loading demo data...' : 'Demo Mode - Sample certifications loaded'}
                  </span>
                </>
              ) : (
                <>
                  <FlaskConical className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Enable demo mode to see sample staff certifications
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isDemoMode && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={refreshDemoData}
                  className="border-gold/30 text-gold hover:bg-gold/10"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh
                </Button>
              )}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={handleDemoToggle}
                  className="data-[state=checked]:bg-gold"
                />
              </div>
            </div>
          </div>

          {/* Demo Data Indicator */}
          <DemoDataIndicator 
            show={isDemoMode && settings.showCertifications} 
            label="Viewing sample staff certifications (7 staff, 24 certifications with expired, expiring, and current statuses)" 
            className="mb-6"
          />
          
          {/* Back Button - uses browser history for reliable navigation */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => window.history.back()}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>

          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
                <Shield className="h-8 w-8 text-accent" />
                Staff Certification Tracker
              </h1>
              <p className="text-muted-foreground mt-1">
                Track and manage your team&apos;s certifications in one place
              </p>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <span className="text-sm text-muted-foreground">{user?.email || (isDemoMode ? "Demo Mode" : "")}</span>
              {user && (
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              )}
            </div>
          </div>

          <Tabs defaultValue="dashboard" className="space-y-6 w-full">
            <TabsList className="grid w-full max-w-lg grid-cols-4 overflow-hidden" data-demo="staff-list">
              <TabsTrigger value="dashboard" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3">
                <LayoutDashboard className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Dashboard</span>
                <span className="sm:hidden">Dash</span>
              </TabsTrigger>
              <TabsTrigger value="staff" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3" data-demo="add-staff">
                <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                Staff
              </TabsTrigger>
              <TabsTrigger value="certifications" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3">
                <Award className="h-3 w-3 sm:h-4 sm:w-4" />
                Certs
              </TabsTrigger>
              <TabsTrigger value="alerts" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3" data-demo="cert-alerts">
                <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
                Alerts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <div className="space-y-6">
                <CertificationDashboard stats={dashboardStats} expiringItems={expiringItems} />
                
                {/* Bulk Import Actions */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      <BulkStaffImport onImportComplete={fetchData} />
                      <BulkCertificationImport 
                        staffMembers={staff.map(s => ({ id: s.id, first_name: s.first_name, last_name: s.last_name }))}
                        certificationTypes={certificationTypes.map(ct => ({ id: ct.id, name: ct.name }))}
                        onImportComplete={fetchData}
                      />
                      <CertificationReportPDF
                        staffMembers={staff}
                        certifications={certifications}
                        certificationTypes={certificationTypes}
                        agencyName={user?.email?.split('@')[1]?.split('.')[0] || "Your Agency"}
                      />
                      <WeeklyReportScheduler />
                    </div>
                  </CardContent>
                </Card>
                
                {/* Upgrade CTA for premium features */}
                <InPageUpgradeCTA
                  requiredTier="professional"
                  featureName="Auto Email Reminders"
                  featureDescription="Automatically send email reminders to staff when certifications are expiring soon"
                  variant="banner"
                />
              </div>
            </TabsContent>

            <TabsContent value="staff">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <StaffList
                    staff={staffWithStatus}
                    onSelectStaff={(s) => setSelectedStaff(s as StaffMember)}
                    onAddStaff={() => setShowAddStaff(true)}
                    selectedStaffId={selectedStaff?.id}
                  />
                </div>

                <div className="lg:col-span-2">
                  {selectedStaff ? (
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                          <CardTitle>
                            {selectedStaff.first_name} {selectedStaff.last_name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {selectedStaff.position || "No position set"}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <StaffIDBadge
                            staffMember={selectedStaff}
                            certifications={certifications}
                            certificationTypes={certificationTypes}
                            agencyName={user?.email?.split('@')[1]?.split('.')[0] || "DODD Provider Agency"}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingStaff(selectedStaff)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteStaff(selectedStaff.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <h4 className="font-medium mb-4">Certifications</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {certificationTypes.map((certType) => {
                            const cert = selectedStaffCertifications.find(
                              c => c.certification_type_id === certType.id
                            );
                            return (
                              <CertificationCard
                                key={certType.id}
                                certificationType={certType}
                                certification={cert}
                                onAdd={() => {
                                  setPreselectedCertType(certType.id);
                                  setShowAddCert(true);
                                }}
                                onEdit={() => {
                                  if (cert) {
                                    setEditingCert(cert);
                                  }
                                }}
                                onDelete={() => {
                                  if (cert) handleDeleteCertification(cert.id);
                                }}
                              />
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="h-full flex items-center justify-center min-h-[400px]">
                      <CardContent className="text-center">
                        <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-lg font-medium text-foreground mb-2">
                          Select a staff member
                        </p>
                        <p className="text-muted-foreground">
                          Click on a staff member to view and manage their certifications
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="certifications">
              <Card>
                <CardHeader>
                  <CardTitle>All Certifications Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {certificationTypes.map((certType) => {
                      const certsOfType = certifications.filter(c => c.certification_type_id === certType.id);
                      const validCount = certsOfType.filter(c => !isPast(new Date(c.expiration_date))).length;
                      const expiredCount = certsOfType.filter(c => isPast(new Date(c.expiration_date))).length;
                      
                      return (
                        <div key={certType.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/50 gap-2">
                          <div className="min-w-0 flex-shrink">
                            <p className="font-medium text-foreground truncate">{certType.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {certType.is_required ? "Required" : "Optional"} • {certType.validity_months} months validity
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm flex-shrink-0">
                            <span className="text-[hsl(var(--traffic-green))]">{validCount} valid</span>
                            {expiredCount > 0 && (
                              <span className="text-[hsl(var(--traffic-red))]">{expiredCount} expired</span>
                            )}
                            <span className="text-muted-foreground">{staff.length - certsOfType.length} missing</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="alerts">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TrainingExpirationAlerts
                  staffMembers={staff.map(s => ({ id: s.id, first_name: s.first_name, last_name: s.last_name }))}
                  certifications={certifications.map(c => {
                    const certType = certificationTypes.find(ct => ct.id === c.certification_type_id);
                    return {
                      ...c,
                      certification_type: certType ? { name: certType.name } : undefined,
                    };
                  })}
                  onNavigateToStaff={(staffId) => {
                    const staffMember = staff.find(s => s.id === staffId);
                    if (staffMember) {
                      setSelectedStaff(staffMember);
                    }
                  }}
                />
                
                <div className="space-y-6">
                  <ExpirationNotificationToggle />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Alert Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <h4 className="font-medium text-foreground mb-2">Email Notifications</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          Automated email alerts are sent daily at 8 AM for:
                        </p>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• Certifications expiring within 30 days</li>
                          <li>• Training completions expiring within 30 days</li>
                          <li>• Items expired within the last 7 days</li>
                        </ul>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-muted/50">
                        <h4 className="font-medium text-foreground mb-2">Weekly Digest</h4>
                        <p className="text-sm text-muted-foreground">
                          A compliance summary email is sent every Monday with all upcoming expirations and training opportunities.
                        </p>
                      </div>
                      
                      <InPageUpgradeCTA
                        requiredTier="professional"
                        featureName="Custom Alert Rules"
                        featureDescription="Create custom notification rules with different timing and recipients"
                        variant="inline"
                      />
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />

      {/* Dialogs */}
      <AddStaffDialog
        open={showAddStaff}
        onOpenChange={setShowAddStaff}
        onSubmit={handleAddStaff}
      />

      <AddStaffDialog
        open={!!editingStaff}
        onOpenChange={(open) => !open && setEditingStaff(null)}
        onSubmit={handleUpdateStaff}
        initialData={editingStaff ? {
          ...editingStaff,
          email: editingStaff.email || "",
          phone: editingStaff.phone || "",
          position: editingStaff.position || "",
          hire_date: editingStaff.hire_date ? new Date(editingStaff.hire_date) : undefined,
          id: editingStaff.id,
        } : undefined}
      />

      <AddCertificationDialog
        open={showAddCert}
        onOpenChange={(open) => {
          setShowAddCert(open);
          if (!open) setPreselectedCertType(undefined);
        }}
        onSubmit={handleAddCertification}
        certificationTypes={certificationTypes}
        preselectedTypeId={preselectedCertType}
      />

      <AddCertificationDialog
        open={!!editingCert}
        onOpenChange={(open) => !open && setEditingCert(null)}
        onSubmit={handleUpdateCertification}
        certificationTypes={certificationTypes}
        initialData={editingCert ? {
          certification_type_id: editingCert.certification_type_id,
          issue_date: new Date(editingCert.issue_date),
          expiration_date: new Date(editingCert.expiration_date),
          certificate_number: editingCert.certificate_number || "",
          issuing_organization: editingCert.issuing_organization || "",
          id: editingCert.id,
        } : undefined}
      />
    </div>
  );
}
