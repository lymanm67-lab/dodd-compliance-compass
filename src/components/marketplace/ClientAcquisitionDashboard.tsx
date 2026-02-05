import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Building2, 
  Send, 
  Inbox, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Trash2,
  Edit2,
  Eye
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { CapacityListingForm } from "./CapacityListingForm";
import { ReferralRequestForm } from "./ReferralRequestForm";
import { PROVIDER_TYPE_CONFIG, ProviderTypeId } from "@/constants/providerTypes";
import { format } from "date-fns";

export interface CapacityListing {
  id: string;
  provider_type: string;
  service_type: string;
  capacity_available: number;
  county: string;
  description: string;
  status: string;
  created_at: string;
}

export interface ReferralRequest {
  id: string;
  county_board_name: string;
  county: string;
  provider_type: string;
  service_types: string[];
  capacity_needed: number;
  urgency: string;
  status: string;
  created_at: string;
}

export interface ServiceLead {
  id: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  service_type_needed: string;
  provider_type?: string;
  county: string;
  urgency: string;
  message: string;
  status: string;
  created_at: string;
}

interface ClientAcquisitionDashboardProps {
  isDemoMode?: boolean;
  demoCapacity?: CapacityListing[];
  demoRequests?: ReferralRequest[];
  demoLeads?: ServiceLead[];
}

export function ClientAcquisitionDashboard({ 
  isDemoMode = false,
  demoCapacity = [],
  demoRequests = [],
  demoLeads = []
}: ClientAcquisitionDashboardProps) {
  const { user } = useAuth();
  const [capacityListings, setCapacityListings] = useState<CapacityListing[]>([]);
  const [referralRequests, setReferralRequests] = useState<ReferralRequest[]>([]);
  const [serviceLeads, setServiceLeads] = useState<ServiceLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCapacityForm, setShowCapacityForm] = useState(false);
  const [showReferralForm, setShowReferralForm] = useState(false);
  const [editingListing, setEditingListing] = useState<CapacityListing | null>(null);

  // Use demo data when in demo mode
  const displayCapacity = isDemoMode ? demoCapacity : capacityListings;
  const displayRequests = isDemoMode ? demoRequests : referralRequests;
  const displayLeads = isDemoMode ? demoLeads : serviceLeads;

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listingsRes, requestsRes, leadsRes] = await Promise.all([
        supabase
          .from("provider_capacity_listings")
          .select("*")
          .eq("user_id", user?.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("referral_requests")
          .select("*")
          .eq("user_id", user?.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("service_interest_leads")
          .select("*")
          .eq("provider_user_id", user?.id)
          .order("created_at", { ascending: false }),
      ]);

      if (listingsRes.data) setCapacityListings(listingsRes.data);
      if (requestsRes.data) setReferralRequests(requestsRes.data);
      if (leadsRes.data) setServiceLeads(leadsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteListing = async (id: string) => {
    try {
      const { error } = await supabase
        .from("provider_capacity_listings")
        .delete()
        .eq("id", id);
      if (error) throw error;
      toast.success("Listing deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete listing");
    }
  };

  const updateLeadStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from("service_interest_leads")
        .update({ status, followed_up_at: status === "contacted" ? new Date().toISOString() : null })
        .eq("id", id);
      if (error) throw error;
      toast.success("Lead status updated");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to update lead");
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      active: { variant: "default", icon: CheckCircle2 },
      pending: { variant: "secondary", icon: Clock },
      approved: { variant: "default", icon: CheckCircle2 },
      declined: { variant: "destructive", icon: XCircle },
      new: { variant: "outline", icon: AlertCircle },
      contacted: { variant: "default", icon: CheckCircle2 },
      closed: { variant: "secondary", icon: XCircle },
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getUrgencyBadge = (urgency: string) => {
    if (urgency === "immediate") return <Badge variant="destructive">Immediate</Badge>;
    if (urgency === "urgent") return <Badge className="bg-amber-500">Urgent</Badge>;
    return null;
  };

  const getProviderBadge = (providerType: string) => {
    const config = PROVIDER_TYPE_CONFIG[providerType as ProviderTypeId];
    if (!config) return null;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`gap-1 ${config.color}`}>
        <Icon className="h-3 w-3" />
        {config.shortLabel}
      </Badge>
    );
  };

  const stats = {
    activeListings: displayCapacity.filter(l => l.status === "active").length,
    pendingRequests: displayRequests.filter(r => r.status === "pending").length,
    newLeads: displayLeads.filter(l => l.status === "new").length,
    totalCapacity: displayCapacity.reduce((sum, l) => sum + (l.status === "active" ? l.capacity_available : 0), 0),
  };

  if (!user && !isDemoMode) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Please sign in to access the Client Acquisition Marketplace</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Building2 className="h-4 w-4 text-blue-500" />
              <span className="text-sm">Active Listings</span>
            </div>
            <p className="text-2xl font-bold">{stats.activeListings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="h-4 w-4 text-green-500" />
              <span className="text-sm">Total Capacity</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalCapacity}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Send className="h-4 w-4 text-purple-500" />
              <span className="text-sm">Pending Requests</span>
            </div>
            <p className="text-2xl font-bold">{stats.pendingRequests}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Inbox className="h-4 w-4 text-amber-500" />
              <span className="text-sm">New Leads</span>
            </div>
            <p className="text-2xl font-bold">{stats.newLeads}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Client Acquisition Marketplace
          </CardTitle>
          <CardDescription>
            Manage your capacity listings, referral requests, and incoming leads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="capacity" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <TabsList className="bg-transparent h-auto p-0 flex flex-wrap gap-2">
                <TabsTrigger 
                  value="capacity"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                >
                  <Building2 className="h-4 w-4 text-blue-500" />
                  Capacity ({displayCapacity.length})
                </TabsTrigger>
                <TabsTrigger 
                  value="requests"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                >
                  <Send className="h-4 w-4 text-purple-500" />
                  Requests ({displayRequests.length})
                </TabsTrigger>
                <TabsTrigger 
                  value="leads"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                >
                  <Inbox className="h-4 w-4 text-amber-500" />
                  Leads ({displayLeads.length})
                </TabsTrigger>
              </TabsList>

              <div className="flex gap-2">
                <Button onClick={() => setShowCapacityForm(true)} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Post Capacity
                </Button>
                <Button onClick={() => setShowReferralForm(true)} variant="outline" size="sm">
                  <Send className="h-4 w-4 mr-1" />
                  Request Referral
                </Button>
              </div>
            </div>

            <TabsContent value="capacity" className="space-y-4">
              {loading && !isDemoMode ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : displayCapacity.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No capacity listings yet</p>
                  <p className="text-sm">Post your available openings to attract referrals</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayCapacity.map((listing) => (
                    <div key={listing.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {getProviderBadge(listing.provider_type)}
                            <span className="font-medium">{listing.service_type}</span>
                            {getStatusBadge(listing.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {listing.capacity_available} opening{listing.capacity_available > 1 ? "s" : ""} available
                            {listing.county && ` • ${listing.county} County`}
                          </p>
                          {listing.description && (
                            <p className="text-sm mt-2 line-clamp-2">{listing.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            Posted {format(new Date(listing.created_at), "MMM d, yyyy")}
                          </p>
                        </div>
                        {!isDemoMode && (
                          <div className="flex gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setEditingListing(listing);
                                setShowCapacityForm(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => deleteListing(listing.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="requests" className="space-y-4">
              {loading && !isDemoMode ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : displayRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Send className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No referral requests yet</p>
                  <p className="text-sm">Request referrals from County Boards to grow your client base</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayRequests.map((request) => (
                    <div key={request.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{request.county_board_name}</span>
                            {getStatusBadge(request.status)}
                            {getUrgencyBadge(request.urgency)}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            {getProviderBadge(request.provider_type)}
                            <span className="text-sm text-muted-foreground">
                              {request.capacity_needed} referral{request.capacity_needed > 1 ? "s" : ""} requested
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Services: {request.service_types?.join(", ")}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Submitted {format(new Date(request.created_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="leads" className="space-y-4">
              {loading && !isDemoMode ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : displayLeads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Inbox className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No leads yet</p>
                  <p className="text-sm">Leads from families and SSAs will appear here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayLeads.map((lead) => (
                    <div key={lead.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{lead.contact_name}</span>
                            {getStatusBadge(lead.status)}
                            {getUrgencyBadge(lead.urgency)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {lead.contact_email} {lead.contact_phone && `• ${lead.contact_phone}`}
                          </p>
                          <p className="text-sm">
                            {lead.service_type_needed} {lead.county && `• ${lead.county} County`}
                          </p>
                          {lead.message && (
                            <p className="text-sm mt-2 text-muted-foreground line-clamp-2">
                              "{lead.message}"
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            Received {format(new Date(lead.created_at), "MMM d, yyyy")}
                          </p>
                        </div>
                        {!isDemoMode && lead.status === "new" && (
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => updateLeadStatus(lead.id, "contacted")}
                            >
                              Mark Contacted
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Forms */}
      <CapacityListingForm 
        open={showCapacityForm}
        onOpenChange={(open) => {
          setShowCapacityForm(open);
          if (!open) setEditingListing(null);
        }}
        onSuccess={fetchData}
        editListing={editingListing}
      />
      <ReferralRequestForm
        open={showReferralForm}
        onOpenChange={setShowReferralForm}
        onSuccess={fetchData}
      />
    </div>
  );
}
