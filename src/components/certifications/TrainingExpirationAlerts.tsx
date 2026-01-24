import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Bell, 
  AlertTriangle, 
  Clock, 
  XCircle, 
  CheckCircle,
  Mail,
  Calendar,
  ChevronRight,
  Loader2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { differenceInDays, format, isPast, addDays } from "date-fns";
import { toast } from "sonner";

interface ExpirationItem {
  id: string;
  staffName: string;
  itemName: string;
  itemType: "certification" | "training";
  expirationDate: string;
  daysRemaining: number;
  isExpired: boolean;
  staffId: string;
}

interface TrainingExpirationAlertsProps {
  staffMembers?: Array<{ id: string; first_name: string; last_name: string }>;
  certifications?: Array<{
    id: string;
    staff_id: string;
    expiration_date: string;
    certification_type?: { name: string };
  }>;
  onNavigateToStaff?: (staffId: string) => void;
}

export function TrainingExpirationAlerts({
  staffMembers = [],
  certifications = [],
  onNavigateToStaff,
}: TrainingExpirationAlertsProps) {
  const { user } = useAuth();
  const [trainingCompletions, setTrainingCompletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingAlerts, setSendingAlerts] = useState(false);

  useEffect(() => {
    if (user) {
      fetchTrainingCompletions();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchTrainingCompletions = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("staff_training_completions")
        .select(`
          id,
          staff_id,
          training_name,
          expiration_date,
          staff_members!inner(first_name, last_name)
        `)
        .eq("user_id", user.id)
        .not("expiration_date", "is", null);

      if (error) throw error;
      setTrainingCompletions(data || []);
    } catch (err) {
      console.error("Error fetching training completions:", err);
    } finally {
      setLoading(false);
    }
  };

  const expirationItems = useMemo(() => {
    const items: ExpirationItem[] = [];
    const today = new Date();

    // Add certifications
    certifications.forEach(cert => {
      const expDate = new Date(cert.expiration_date);
      const daysRemaining = differenceInDays(expDate, today);
      const staff = staffMembers.find(s => s.id === cert.staff_id);
      
      if (staff && daysRemaining <= 60) {
        items.push({
          id: cert.id,
          staffName: `${staff.first_name} ${staff.last_name}`,
          itemName: cert.certification_type?.name || "Certification",
          itemType: "certification",
          expirationDate: cert.expiration_date,
          daysRemaining,
          isExpired: isPast(expDate),
          staffId: cert.staff_id,
        });
      }
    });

    // Add training completions
    trainingCompletions.forEach(training => {
      if (!training.expiration_date) return;
      
      const expDate = new Date(training.expiration_date);
      const daysRemaining = differenceInDays(expDate, today);
      const staffData = training.staff_members;
      
      if (staffData && daysRemaining <= 60) {
        items.push({
          id: training.id,
          staffName: `${staffData.first_name} ${staffData.last_name}`,
          itemName: training.training_name,
          itemType: "training",
          expirationDate: training.expiration_date,
          daysRemaining,
          isExpired: isPast(new Date(training.expiration_date)),
          staffId: training.staff_id,
        });
      }
    });

    // Sort by days remaining (most urgent first)
    return items.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [certifications, staffMembers, trainingCompletions]);

  const expiredItems = expirationItems.filter(item => item.isExpired);
  const urgentItems = expirationItems.filter(item => !item.isExpired && item.daysRemaining <= 14);
  const warningItems = expirationItems.filter(item => !item.isExpired && item.daysRemaining > 14 && item.daysRemaining <= 30);
  const upcomingItems = expirationItems.filter(item => !item.isExpired && item.daysRemaining > 30);

  const handleSendAlerts = async () => {
    setSendingAlerts(true);
    try {
      const { data, error } = await supabase.functions.invoke("training-expiration-notifications");
      
      if (error) throw error;
      
      toast.success(`Email alerts sent to ${data.usersNotified || 0} users`);
    } catch (err) {
      console.error("Error sending alerts:", err);
      toast.error("Failed to send email alerts");
    } finally {
      setSendingAlerts(false);
    }
  };

  const getStatusBadge = (item: ExpirationItem) => {
    if (item.isExpired) {
      return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" /> Expired</Badge>;
    }
    if (item.daysRemaining <= 7) {
      return <Badge className="gap-1 bg-destructive"><AlertTriangle className="h-3 w-3" /> {item.daysRemaining}d left</Badge>;
    }
    if (item.daysRemaining <= 14) {
      return <Badge className="gap-1 bg-[hsl(var(--traffic-yellow))]"><Clock className="h-3 w-3" /> {item.daysRemaining}d left</Badge>;
    }
    if (item.daysRemaining <= 30) {
      return <Badge variant="outline" className="gap-1 border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))]"><Clock className="h-3 w-3" /> {item.daysRemaining}d left</Badge>;
    }
    return <Badge variant="secondary" className="gap-1"><Calendar className="h-3 w-3" /> {item.daysRemaining}d</Badge>;
  };

  const renderItemList = (items: ExpirationItem[], emptyMessage: string) => {
    if (items.length === 0) {
      return (
        <div className="text-center py-6 text-muted-foreground">
          <CheckCircle className="h-8 w-8 mx-auto mb-2 text-[hsl(var(--traffic-green))]" />
          <p className="text-sm">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {items.map(item => (
          <div 
            key={`${item.itemType}-${item.id}`}
            className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
            onClick={() => onNavigateToStaff?.(item.staffId)}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm truncate">{item.staffName}</span>
                <Badge variant="secondary" className="text-xs shrink-0">
                  {item.itemType === "certification" ? "Cert" : "Training"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">{item.itemName}</p>
              <p className="text-xs text-muted-foreground">
                {item.isExpired ? "Expired" : "Expires"}: {format(new Date(item.expirationDate), "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {getStatusBadge(item)}
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5 text-accent" />
              Expiration Alerts
            </CardTitle>
            <CardDescription>
              Track certifications and training that need attention
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSendAlerts}
            disabled={sendingAlerts || expirationItems.length === 0}
            className="gap-2"
          >
            {sendingAlerts ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            Send Email Alerts
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Alert */}
        {(expiredItems.length > 0 || urgentItems.length > 0) && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Action Required</AlertTitle>
            <AlertDescription>
              {expiredItems.length > 0 && `${expiredItems.length} expired item${expiredItems.length > 1 ? "s" : ""}`}
              {expiredItems.length > 0 && urgentItems.length > 0 && " and "}
              {urgentItems.length > 0 && `${urgentItems.length} expiring within 2 weeks`}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-destructive/10">
            <p className="text-xl font-bold text-destructive">{expiredItems.length}</p>
            <p className="text-xs text-muted-foreground">Expired</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-accent/10">
            <p className="text-xl font-bold text-accent">{urgentItems.length}</p>
            <p className="text-xs text-muted-foreground">Urgent</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-[hsl(var(--traffic-yellow))]/10">
            <p className="text-xl font-bold text-[hsl(var(--traffic-yellow))]">{warningItems.length}</p>
            <p className="text-xs text-muted-foreground">Warning</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-xl font-bold text-muted-foreground">{upcomingItems.length}</p>
            <p className="text-xs text-muted-foreground">Upcoming</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="all" className="text-xs">
              All ({expirationItems.length})
            </TabsTrigger>
            <TabsTrigger value="expired" className="text-xs">
              Expired ({expiredItems.length})
            </TabsTrigger>
            <TabsTrigger value="urgent" className="text-xs">
              Urgent ({urgentItems.length})
            </TabsTrigger>
            <TabsTrigger value="warning" className="text-xs">
              Warning ({warningItems.length})
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[300px] mt-4">
            <TabsContent value="all" className="mt-0">
              {renderItemList(expirationItems, "No items expiring within 60 days")}
            </TabsContent>
            <TabsContent value="expired" className="mt-0">
              {renderItemList(expiredItems, "No expired items")}
            </TabsContent>
            <TabsContent value="urgent" className="mt-0">
              {renderItemList(urgentItems, "No items expiring within 2 weeks")}
            </TabsContent>
            <TabsContent value="warning" className="mt-0">
              {renderItemList(warningItems, "No items expiring within 30 days")}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </CardContent>
    </Card>
  );
}
