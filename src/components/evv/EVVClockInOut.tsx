import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Clock, MapPin, Play, Square, CheckCircle2, AlertCircle, Phone, Home, Fingerprint, Navigation, ShieldAlert, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { geocodeAddress, haversineMeters } from "@/lib/geo";
import { ScheduledVisitPicker } from "@/components/forms-engine";
import type { ScheduledVisit } from "@/lib/zions/schedule";

const GEOFENCE_RADIUS_M = 150; // meters — flagged but not blocked beyond this

type VerificationMethod = "gps" | "manual_address" | "telephony" | "fvv";

interface Client {
  id: string;
  first_name: string;
  last_name: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
}

export interface PresetShift {
  shiftId: string;
  clientName: string;
  service: string;
  address: string;
  startTime: string;
  endTime: string;
  shiftDate: string;
}

export function EVVClockInOut({
  clientsOverride,
  presetShift,
}: { clientsOverride?: Client[]; presetShift?: PresetShift } = {}) {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>(clientsOverride ?? []);
  const [selectedClient, setSelectedClient] = useState<string>();
  const [serviceType, setServiceType] = useState<string>();
  const [notes, setNotes] = useState("");
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentVisit, setCurrentVisit] = useState<any>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<VerificationMethod>("gps");
  const [gpsAvailable, setGpsAvailable] = useState(true);
  const [manualAddress, setManualAddress] = useState("");
  const [telephonyCode, setTelephonyCode] = useState("");
  const [fvvCode, setFvvCode] = useState("");
  const [fvvDeviceId, setFvvDeviceId] = useState("");

  // Live GPS state
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [liveAccuracy, setLiveAccuracy] = useState<number | null>(null);
  const [clientGeo, setClientGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    if (user) {
      if (clientsOverride === undefined) fetchClients();
      checkActiveVisit();
      checkGPSAvailability();
    }
  }, [user]);

  // Prefill from a scheduled shift selected in the scheduler
  useEffect(() => {
    if (!presetShift) return;
    // Try to match the client by name; otherwise fall back to manual address
    const match = clients.find(
      (c) => `${c.first_name} ${c.last_name}`.toLowerCase() === presetShift.clientName.toLowerCase()
    );
    if (match) setSelectedClient(match.id);
    if (presetShift.service) setServiceType(presetShift.service);
    if (presetShift.address) {
      setManualAddress(presetShift.address);
      if (!match) setVerificationMethod("manual_address");
    }
    setNotes(
      `Scheduled visit: ${presetShift.clientName} · ${presetShift.service} · ${presetShift.startTime}–${presetShift.endTime}`
    );
  }, [presetShift?.shiftId, clients.length]);

  // Live watch position whenever GPS is the chosen method
  useEffect(() => {
    if (verificationMethod !== "gps" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLiveCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLiveAccuracy(pos.coords.accuracy);
        setGpsAvailable(true);
      },
      () => {
        setLiveCoords(null);
        setLiveAccuracy(null);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [verificationMethod]);

  // Geocode the selected client's address for geofence comparison
  useEffect(() => {
    const client = clients.find((c) => c.id === selectedClient);
    if (!client?.address) {
      setClientGeo(null);
      return;
    }
    const fullAddress = `${client.address}, ${client.city || ""}, ${client.state || ""} ${client.zip_code || ""}`.trim();
    setGeocoding(true);
    setClientGeo(null);
    geocodeAddress(fullAddress)
      .then((coords) => setClientGeo(coords))
      .finally(() => setGeocoding(false));
  }, [selectedClient, clients]);

  const checkGPSAvailability = () => {
    if (!navigator.geolocation) {
      setGpsAvailable(false);
      setVerificationMethod("manual_address");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setGpsAvailable(true),
      (error) => {
        if (error.code === error.PERMISSION_DENIED || error.code === error.POSITION_UNAVAILABLE) {
          setGpsAvailable(false);
          setVerificationMethod("manual_address");
        }
      },
      { timeout: 5000 }
    );
  };

  const fetchClients = async () => {
    const { data, error } = await supabase
      .from("evv_clients")
      .select("id, first_name, last_name, address, city, state, zip_code")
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

  const getCurrentLocation = (): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation || verificationMethod !== "gps") {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  const getVerificationData = async () => {
    switch (verificationMethod) {
      case "gps":
        const loc = await getCurrentLocation();
        if (!loc) {
          toast.error("GPS unavailable. Please select an alternative verification method.");
          return null;
        }
        let geofenceNote: string | undefined;
        if (clientGeo) {
          const dist = Math.round(haversineMeters(loc, clientGeo));
          if (dist > GEOFENCE_RADIUS_M) {
            toast.warning(`Outside geofence: ${dist}m from client address. Visit will be flagged.`);
            geofenceNote = `GEOFENCE FLAG: ${dist}m from client address (limit ${GEOFENCE_RADIUS_M}m)`;
          }
        }
        return {
          clock_in_latitude: loc.lat,
          clock_in_longitude: loc.lng,
          clock_in_method: "gps",
          ...(geofenceNote ? { visit_notes: geofenceNote } : {}),
        };
      case "manual_address":
        if (!manualAddress.trim()) {
          toast.error("Please enter the service address");
          return null;
        }
        return {
          clock_in_method: "manual_address",
          visit_notes: `Manual Address Verification: ${manualAddress}`
        };
      case "telephony":
        if (!telephonyCode.trim()) {
          toast.error("Please enter the telephony verification code");
          return null;
        }
        return {
          clock_in_method: "telephony",
          visit_notes: `Telephony Code: ${telephonyCode}`
        };
      case "fvv": {
        const code = fvvCode.trim();
        const deviceId = fvvDeviceId.trim();
        if (!/^\d{6}$/.test(code)) {
          toast.error("FVV code must be exactly 6 digits");
          return null;
        }
        if (!deviceId) {
          toast.error("Please enter the FVV Device ID (printed on the device)");
          return null;
        }
        if (deviceId.length > 50) {
          toast.error("Device ID is too long (max 50 characters)");
          return null;
        }
        return {
          clock_in_method: "fvv",
          visit_notes: `FVV Device ID: ${deviceId} | Code: ${code} | Entered: ${new Date().toISOString()}`
        };
      }
      default:
        return null;
    }
  };

  const handleClockIn = async () => {
    if (!selectedClient || !serviceType) {
      toast.error("Please select a client and service type");
      return;
    }

    setIsLoading(true);
    try {
      const verificationData = await getVerificationData();
      if (!verificationData) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("evv_visits")
        .insert({
          user_id: user?.id,
          client_id: selectedClient,
          service_type: serviceType,
          actual_clock_in: new Date().toISOString(),
          status: "in_progress",
          ...verificationData
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentVisit(data);
      setIsClockedIn(true);
      toast.success(`Successfully clocked in with ${verificationMethod.replace("_", " ")} verification`);
      window.dispatchEvent(new CustomEvent("focusos:clockEvent", { detail: { kind: "clockIn", source: "evv", clientName: (() => { const c = clients.find(c => c.id === selectedClient); return c ? `${c.first_name} ${c.last_name}` : undefined; })(), service: serviceType } }));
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
      const loc = verificationMethod === "gps" ? await getCurrentLocation() : null;

      const clockOutData: any = {
        actual_clock_out: new Date().toISOString(),
        clock_out_method: verificationMethod,
        visit_notes: notes,
        status: "completed",
        verification_status: "verified"
      };

      if (loc) {
        clockOutData.clock_out_latitude = loc.lat;
        clockOutData.clock_out_longitude = loc.lng;
      }

      const { error } = await supabase
        .from("evv_visits")
        .update(clockOutData)
        .eq("id", currentVisit.id);

      if (error) throw error;

      setIsClockedIn(false);
      setCurrentVisit(null);
      setNotes("");
      setSelectedClient(undefined);
      setServiceType(undefined);
      setManualAddress("");
      setTelephonyCode("");
      toast.success(`Successfully clocked out with ${verificationMethod.replace("_", " ")} verification`);
      window.dispatchEvent(new CustomEvent("focusos:clockEvent", { detail: { kind: "clockOut", source: "evv" } }));
    } catch (error: any) {
      toast.error(error.message || "Failed to clock out");
    } finally {
      setIsLoading(false);
    }
  };

  const serviceTypes = [
    // DD Waiver Services
    "Homemaker/Personal Care",
    "Adult Day Services",
    "Residential Habilitation",
    "Non-Medical Transportation",
    "Respite Care",
    "Supported Employment",
    "Remote Support",
    "Community Integration",
    // Home Health Services (MCO/HCBS)
    "G0299 - Skilled Nursing (RN)",
    "G0300 - Skilled Nursing (LPN)",
    "T1019 - Personal Care Services",
    "T1021 - Home Health Aide",
    "97110 - Physical Therapy",
    "97530 - Occupational Therapy",
    "92507 - Speech Therapy"
  ];

  const selectedClientData = clients.find(c => c.id === selectedClient);

  const handlePickScheduled = (v: ScheduledVisit) => {
    // Match scheduled client (free-text name) to a roster client (case-insensitive)
    const target = (v.clientName || "").trim().toLowerCase();
    const match = clients.find((c) => {
      const full = `${c.first_name} ${c.last_name}`.trim().toLowerCase();
      return full === target || full.includes(target) || target.includes(full);
    });

    if (match) {
      setSelectedClient(match.id);
      if (match.address) {
        setManualAddress(`${match.address}, ${match.city || ""}, ${match.state || ""} ${match.zip_code || ""}`.trim());
      } else if (v.address) {
        setManualAddress(v.address);
      }
    } else if (v.address) {
      setManualAddress(v.address);
    }

    // Match service if it's in our list, otherwise leave for the DSP to confirm
    const svcMatch = serviceTypes.find(
      (s) => s.toLowerCase() === v.service.toLowerCase() || s.toLowerCase().includes(v.service.toLowerCase())
    );
    if (svcMatch) setServiceType(svcMatch);

    if (match && svcMatch) {
      toast.success(`Loaded ${v.clientName} · ${svcMatch}`);
    } else if (!match) {
      toast.warning(`"${v.clientName}" isn't in your EVV client roster yet — add them with "Add client".`);
    } else {
      toast.message("Scheduled visit loaded — confirm the service type.");
    }
  };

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
              <ScheduledVisitPicker
                onPick={handlePickScheduled}
                hint="Pulls client, service, and address from today's Schedule so you don't re-enter them."
              />

              <div className="space-y-2">
                <label className="text-sm font-medium">Client</label>
                <Select value={selectedClient} onValueChange={(value) => {
                  setSelectedClient(value);
                  const client = clients.find(c => c.id === value);
                  if (client?.address) {
                    setManualAddress(`${client.address}, ${client.city || ""}, ${client.state || ""} ${client.zip_code || ""}`.trim());
                  }
                }}>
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

              {/* Verification Method Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Verification Method</label>
                {!gpsAvailable && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm">
                    <AlertCircle className="h-4 w-4 inline mr-2 text-amber-500" />
                    GPS unavailable. Please use an alternative method.
                  </div>
                )}
                <RadioGroup value={verificationMethod} onValueChange={(v) => setVerificationMethod(v as VerificationMethod)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="gps" id="gps" disabled={!gpsAvailable} />
                    <Label htmlFor="gps" className={`flex items-center gap-2 ${!gpsAvailable ? "text-muted-foreground" : ""}`}>
                      <MapPin className="h-4 w-4" />
                      GPS Location {!gpsAvailable && "(Unavailable)"}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="manual_address" id="manual" />
                    <Label htmlFor="manual" className="flex items-center gap-2">
                      <Home className="h-4 w-4" />
                      Manual Address Entry
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="telephony" id="telephony" />
                    <Label htmlFor="telephony" className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Telephony (Phone Verification)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="fvv" id="fvv" />
                    <Label htmlFor="fvv" className="flex items-center gap-2">
                      <Fingerprint className="h-4 w-4" />
                      Fixed Visit Verification Device
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* How-to instructions for the selected method */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center gap-2 mb-2">
                  {verificationMethod === "gps" && <MapPin className="h-4 w-4 text-primary" />}
                  {verificationMethod === "manual_address" && <Home className="h-4 w-4 text-primary" />}
                  {verificationMethod === "telephony" && <Phone className="h-4 w-4 text-primary" />}
                  {verificationMethod === "fvv" && <Fingerprint className="h-4 w-4 text-primary" />}
                  <h4 className="font-medium text-sm">
                    How to use{" "}
                    {verificationMethod === "gps"
                      ? "GPS Location"
                      : verificationMethod === "manual_address"
                        ? "Manual Address Entry"
                        : verificationMethod === "telephony"
                          ? "Telephony Verification"
                          : "Fixed Visit Verification (FVV) Device"}
                  </h4>
                </div>

                {verificationMethod === "gps" && (
                  <ol className="text-xs sm:text-sm text-foreground space-y-1 list-decimal list-inside">
                    <li>Allow location access when your browser/phone prompts you (required once).</li>
                    <li>Stand inside or just outside the client's home before tapping Clock In.</li>
                    <li>Wait for the live accuracy badge to turn <span className="text-emerald-600 font-medium">green (≤20m)</span> for best results.</li>
                    <li>The geofence panel shows your distance from the client's address — stay within 150m.</li>
                    <li>Tap <strong>Clock In</strong>. If outside the geofence, a flag is logged but the visit still records.</li>
                    <li>At end of visit, return to this screen and tap <strong>Clock Out</strong>.</li>
                  </ol>
                )}

                {verificationMethod === "manual_address" && (
                  <ol className="text-xs sm:text-sm text-foreground space-y-1 list-decimal list-inside">
                    <li>Use this method when GPS is unavailable, denied, or inaccurate (e.g., rural area).</li>
                    <li>Type the <strong>full street address</strong> where the service is being delivered.</li>
                    <li>Include apartment/unit number if applicable.</li>
                    <li>Tap <strong>Clock In</strong> — the address is saved as the verification record.</li>
                    <li>DODD requires a brief reason GPS wasn't used (add to visit notes if needed).</li>
                    <li>Repeat the address entry at clock-out to confirm location.</li>
                  </ol>
                )}

                {verificationMethod === "telephony" && (
                  <ol className="text-xs sm:text-sm text-foreground space-y-1 list-decimal list-inside">
                    <li>Use the client's <strong>landline or registered home phone</strong> to call the EVV verification line.</li>
                    <li>Follow the IVR prompts — you'll receive a unique verification code.</li>
                    <li>Enter that code in the field below.</li>
                    <li>Tap <strong>Clock In</strong> — the call's caller-ID confirms you were at the client's location.</li>
                    <li>Repeat the call and code entry at clock-out.</li>
                    <li>Best for clients without reliable mobile/GPS access.</li>
                  </ol>
                )}

                {verificationMethod === "fvv" && (
                  <ol className="text-xs sm:text-sm text-foreground space-y-1 list-decimal list-inside">
                    <li>FVV is a small tamper-resistant device installed in the client's home (one-time setup).</li>
                    <li>At arrival, press the device button — it generates a time-stamped <strong>6-digit code</strong>.</li>
                    <li>Enter the code on this screen and tap <strong>Clock In</strong>.</li>
                    <li>Press the device again at end of visit and enter the new code at <strong>Clock Out</strong>.</li>
                    <li>Use this method when neither GPS nor a phone is available at the home.</li>
                    <li>Codes can be entered up to 7 days later if the device was offline.</li>
                  </ol>
                )}
              </div>

              {/* Live GPS + Geofence Panel */}
              {verificationMethod === "gps" && gpsAvailable && (() => {
                const distance =
                  liveCoords && clientGeo ? haversineMeters(liveCoords, clientGeo) : null;
                const insideFence = distance !== null && distance <= GEOFENCE_RADIUS_M;
                const accColor =
                  liveAccuracy === null
                    ? "text-muted-foreground"
                    : liveAccuracy <= 20
                    ? "text-emerald-600"
                    : liveAccuracy <= 100
                    ? "text-amber-600"
                    : "text-red-600";
                return (
                  <div className="rounded-lg border p-3 space-y-2 bg-muted/30">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <Navigation className="h-4 w-4" /> Live GPS
                      </span>
                      <span className={`font-mono ${accColor}`}>
                        {liveAccuracy !== null ? `±${Math.round(liveAccuracy)}m` : "Acquiring…"}
                      </span>
                    </div>
                    {liveCoords && (
                      <p className="text-xs text-muted-foreground font-mono">
                        {liveCoords.lat.toFixed(6)}, {liveCoords.lng.toFixed(6)}
                      </p>
                    )}
                    {selectedClient ? (
                      geocoding ? (
                        <p className="text-xs text-muted-foreground">Locating client address…</p>
                      ) : !clientGeo ? (
                        <p className="text-xs text-amber-600">
                          Could not geocode client address — geofence check skipped.
                        </p>
                      ) : distance === null ? (
                        <p className="text-xs text-muted-foreground">Waiting for GPS fix…</p>
                      ) : insideFence ? (
                        <div className="flex items-center gap-2 text-xs text-emerald-700">
                          <ShieldCheck className="h-4 w-4" />
                          Inside geofence ({Math.round(distance)}m from client address, limit {GEOFENCE_RADIUS_M}m)
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-red-700">
                          <ShieldAlert className="h-4 w-4" />
                          Outside geofence ({Math.round(distance)}m from client address) — visit will be flagged
                        </div>
                      )
                    ) : (
                      <p className="text-xs text-muted-foreground">Select a client to enable geofence check.</p>
                    )}
                  </div>
                );
              })()}

              {/* Alternative Method Inputs */}
              {verificationMethod === "manual_address" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Service Location Address</label>
                  <Input
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    placeholder="Enter the address where service is being provided"
                  />
                  {selectedClientData?.address && (
                    <p className="text-xs text-muted-foreground">
                      Client's registered address: {selectedClientData.address}, {selectedClientData.city}
                    </p>
                  )}
                </div>
              )}

              {verificationMethod === "telephony" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Telephony Verification Code</label>
                  <Input
                    value={telephonyCode}
                    onChange={(e) => setTelephonyCode(e.target.value)}
                    placeholder="Enter code from IVR system"
                  />
                  <p className="text-xs text-muted-foreground">
                    Call 1-800-XXX-XXXX and enter client ID to receive verification code
                  </p>
                </div>
              )}

              {verificationMethod === "fvv" && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">FVV Device ID</label>
                    <Input
                      value={fvvDeviceId}
                      onChange={(e) => setFvvDeviceId(e.target.value.slice(0, 50))}
                      placeholder="e.g. SAND-04827 (printed on device)"
                      maxLength={50}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">6-Digit Visit Code</label>
                    <Input
                      value={fvvCode}
                      onChange={(e) => setFvvCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      inputMode="numeric"
                      maxLength={6}
                      className="font-mono text-lg tracking-widest text-center"
                    />
                    {fvvCode.length > 0 && fvvCode.length < 6 && (
                      <p className="text-xs text-amber-600">Code must be 6 digits ({fvvCode.length}/6)</p>
                    )}
                    {fvvCode.length === 6 && (
                      <p className="text-xs text-emerald-600">✓ Valid format — ready to clock in</p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Press the button on the FVV device, then enter the code shown. Codes expire after 7 days.
                  </p>
                </div>
              )}

              <Button 
                onClick={handleClockIn} 
                disabled={isLoading || !selectedClient || !serviceType}
                className="w-full bg-primary"
                size="lg"
              >
                <Play className="h-4 w-4 mr-2" />
                {isLoading ? "Verifying..." : `Clock In with ${verificationMethod === "gps" ? "GPS" : verificationMethod === "manual_address" ? "Address" : verificationMethod === "telephony" ? "Phone" : "FVV"}`}
              </Button>
            </>
          ) : (
            <>
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span className="font-medium">Visit In Progress</span>
                </div>
                <p className="text-sm text-foreground">
                  Service: {currentVisit?.service_type}
                </p>
                <p className="text-sm text-foreground">
                  Started: {new Date(currentVisit?.actual_clock_in).toLocaleTimeString()}
                </p>
                <Badge variant="outline" className="mt-2">
                  Method: {currentVisit?.clock_in_method?.replace("_", " ")}
                </Badge>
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
                {isLoading ? "Verifying..." : "Clock Out"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            EVV Verification Methods
          </CardTitle>
          <CardDescription>
            Multiple verification options for Ohio EVV compliance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <h4 className="font-medium mb-2">Ohio EVV Requirements</h4>
              <ul className="text-sm text-foreground space-y-1">
                <li>• GPS coordinates (preferred method)</li>
                <li>• Manual address entry (when GPS unavailable)</li>
                <li>• Telephony/IVR verification</li>
                <li>• Fixed Visit Verification devices</li>
                <li>• Compliant with 21st Century Cures Act</li>
              </ul>
            </div>

            {isClockedIn && currentVisit && (
              <div className="p-4 rounded-lg border">
                <h4 className="font-medium mb-2">Current Visit Verification</h4>
                <Badge variant="outline" className="mb-2">
                  {currentVisit.clock_in_method?.replace("_", " ").toUpperCase()}
                </Badge>
                {currentVisit.clock_in_latitude && (
                  <>
                    <p className="text-sm text-foreground">
                      Lat: {currentVisit.clock_in_latitude?.toFixed(6)}
                    </p>
                    <p className="text-sm text-foreground">
                      Lng: {currentVisit.clock_in_longitude?.toFixed(6)}
                    </p>
                  </>
                )}
                <Badge variant="outline" className="mt-2">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Verified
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
