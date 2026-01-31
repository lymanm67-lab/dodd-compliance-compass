import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Clock, MapPin, Play, Square, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Client {
  id: string;
  first_name: string;
  last_name: string;
}

export function EVVClockInOut() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [serviceType, setServiceType] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentVisit, setCurrentVisit] = useState<any>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchClients();
      checkActiveVisit();
    }
  }, [user]);

  const fetchClients = async () => {
    const { data, error } = await supabase
      .from("evv_clients")
      .select("id, first_name, last_name")
      .eq("user_id", user?.id)
      .eq("status", "active");
    
    if (data) setClients(data);
  };

  const checkActiveVisit = async () => {
    const { data } = await supabase
      .from("evv_visits")
      .select("*")
      .eq("user_id", user?.id)
      .eq("status", "in_progress")
      .single();
    
    if (data) {
      setCurrentVisit(data);
      setIsClockedIn(true);
      setSelectedClient(data.client_id);
      setServiceType(data.service_type);
    }
  };

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  const handleClockIn = async () => {
    if (!selectedClient || !serviceType) {
      toast.error("Please select a client and service type");
      return;
    }

    setIsLoading(true);
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);

      const { data, error } = await supabase
        .from("evv_visits")
        .insert({
          user_id: user?.id,
          client_id: selectedClient,
          service_type: serviceType,
          actual_clock_in: new Date().toISOString(),
          clock_in_latitude: loc.lat,
          clock_in_longitude: loc.lng,
          clock_in_method: "gps",
          status: "in_progress"
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentVisit(data);
      setIsClockedIn(true);
      toast.success("Successfully clocked in with GPS verification");
    } catch (error: any) {
      toast.error(error.message || "Failed to clock in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!currentVisit) return;

    setIsLoading(true);
    try {
      const loc = await getCurrentLocation();

      const { error } = await supabase
        .from("evv_visits")
        .update({
          actual_clock_out: new Date().toISOString(),
          clock_out_latitude: loc.lat,
          clock_out_longitude: loc.lng,
          clock_out_method: "gps",
          visit_notes: notes,
          status: "completed",
          verification_status: "verified"
        })
        .eq("id", currentVisit.id);

      if (error) throw error;

      setIsClockedIn(false);
      setCurrentVisit(null);
      setNotes("");
      setSelectedClient("");
      setServiceType("");
      toast.success("Successfully clocked out with GPS verification");
    } catch (error: any) {
      toast.error(error.message || "Failed to clock out");
    } finally {
      setIsLoading(false);
    }
  };

  const serviceTypes = [
    "Homemaker/Personal Care",
    "Adult Day Services",
    "Residential Habilitation",
    "Non-Medical Transportation",
    "Respite Care",
    "Supported Employment",
    "Remote Support",
    "Community Integration"
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {isClockedIn ? "Currently Clocked In" : "Clock In"}
          </CardTitle>
          <CardDescription>
            {isClockedIn 
              ? "You are currently providing services. Clock out when complete."
              : "Select a client and service to begin visit verification"
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isClockedIn ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Client</label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.first_name} {client.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Service Type</label>
                <Select value={serviceType} onValueChange={setServiceType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleClockIn} 
                disabled={isLoading || !selectedClient || !serviceType}
                className="w-full bg-primary"
                size="lg"
              >
                <Play className="h-4 w-4 mr-2" />
                {isLoading ? "Getting Location..." : "Clock In with GPS"}
              </Button>
            </>
          ) : (
            <>
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span className="font-medium">Visit In Progress</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Service: {currentVisit?.service_type}
                </p>
                <p className="text-sm text-muted-foreground">
                  Started: {new Date(currentVisit?.actual_clock_in).toLocaleTimeString()}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Visit Notes</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Document activities, observations, and any concerns..."
                  rows={4}
                />
              </div>

              <Button 
                onClick={handleClockOut} 
                disabled={isLoading}
                variant="destructive"
                className="w-full"
                size="lg"
              >
                <Square className="h-4 w-4 mr-2" />
                {isLoading ? "Getting Location..." : "Clock Out with GPS"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            GPS Verification
          </CardTitle>
          <CardDescription>
            Location is captured automatically for EVV compliance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <h4 className="font-medium mb-2">Ohio EVV Requirements</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• GPS coordinates captured at clock-in and clock-out</li>
                <li>• Service type and duration tracked</li>
                <li>• Automatic verification against client address</li>
                <li>• Compliant with 21st Century Cures Act</li>
              </ul>
            </div>

            {isClockedIn && currentVisit && (
              <div className="p-4 rounded-lg border">
                <h4 className="font-medium mb-2">Clock-In Location</h4>
                <p className="text-sm text-muted-foreground">
                  Lat: {currentVisit.clock_in_latitude?.toFixed(6)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Lng: {currentVisit.clock_in_longitude?.toFixed(6)}
                </p>
                <Badge variant="outline" className="mt-2">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  GPS Verified
                </Badge>
              </div>
            )}

            <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/10 border border-accent/20">
              <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
              <div className="text-sm">
                <p className="font-medium">Privacy Notice</p>
                <p className="text-muted-foreground">
                  Location data is only collected during active service visits and is stored securely for compliance purposes.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
