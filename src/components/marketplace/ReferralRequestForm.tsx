import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { PROVIDER_TYPES_LIST } from "@/constants/providerTypes";

const formSchema = z.object({
  county_board_name: z.string().min(1, "County Board name is required"),
  county: z.string().min(1, "County is required"),
  provider_type: z.string().min(1, "Provider type is required"),
  service_types: z.array(z.string()).min(1, "Select at least one service type"),
  capacity_needed: z.number().min(1, "Must need at least 1 referral"),
  urgency: z.string().default("standard"),
  message: z.string().optional(),
  contact_name: z.string().min(1, "Contact name is required"),
  contact_email: z.string().email("Valid email required"),
  contact_phone: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface ReferralRequestFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  countyBoard?: { name: string; county: string };
}

const SERVICE_OPTIONS: Record<string, string[]> = {
  "icf": ["24-Hour Residential Care", "Respite Care"],
  "group-home": ["Community Living", "Respite", "Shared Living"],
  "shared-living": ["Adult Foster Care", "Supported Living"],
  "independent": ["Personal Care", "Homemaker", "Respite"],
  "agency-nonmed": ["Supported Employment", "Day Services", "Transportation"],
  "home-health": ["Skilled Nursing", "Physical Therapy", "Occupational Therapy"],
  "youth-housing": ["QRTP Services", "Therapeutic Foster Care"],
  "money-manager": ["Representative Payee", "Financial Coaching"],
  "medical-transport": ["Non-Emergency Medical Transport", "Wheelchair Transport"],
  "adult-day": ["Adult Day Services", "Community Integration"],
};

export function ReferralRequestForm({ open, onOpenChange, onSuccess, countyBoard }: ReferralRequestFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedProviderType, setSelectedProviderType] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      county_board_name: countyBoard?.name || "",
      county: countyBoard?.county || "",
      provider_type: "",
      service_types: [],
      capacity_needed: 1,
      urgency: "standard",
      message: "",
      contact_name: "",
      contact_email: user?.email || "",
      contact_phone: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!user) {
      toast.error("Please sign in to request referrals");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("referral_requests")
        .insert({
          county_board_name: data.county_board_name,
          county: data.county,
          provider_type: data.provider_type,
          service_types: data.service_types,
          capacity_needed: data.capacity_needed,
          urgency: data.urgency,
          message: data.message || null,
          contact_name: data.contact_name,
          contact_email: data.contact_email,
          contact_phone: data.contact_phone || null,
          user_id: user.id,
          status: "pending",
        });

      if (error) throw error;

      toast.success("Referral request submitted! The County Board will be notified.");
      reset();
      setSelectedServices([]);
      setSelectedProviderType("");
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  const toggleService = (service: string) => {
    const updated = selectedServices.includes(service)
      ? selectedServices.filter(s => s !== service)
      : [...selectedServices, service];
    setSelectedServices(updated);
    setValue("service_types", updated);
  };

  const availableServices = selectedProviderType ? SERVICE_OPTIONS[selectedProviderType] || [] : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Request Referrals</DialogTitle>
          <DialogDescription>
            Submit a referral request to a County Board to express your interest in receiving client referrals
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>County Board Name *</Label>
              <Input 
                placeholder="e.g., Franklin County DD Board"
                {...register("county_board_name")}
                disabled={!!countyBoard}
              />
              {errors.county_board_name && (
                <p className="text-sm text-destructive">{errors.county_board_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>County *</Label>
              <Input 
                placeholder="e.g., Franklin"
                {...register("county")}
                disabled={!!countyBoard}
              />
              {errors.county && (
                <p className="text-sm text-destructive">{errors.county.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Provider Type *</Label>
            <Select 
              value={selectedProviderType} 
              onValueChange={(val) => {
                setSelectedProviderType(val);
                setValue("provider_type", val);
                setSelectedServices([]);
                setValue("service_types", []);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your provider type" />
              </SelectTrigger>
              <SelectContent>
                {PROVIDER_TYPES_LIST.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.provider_type && (
              <p className="text-sm text-destructive">{errors.provider_type.message}</p>
            )}
          </div>

          {availableServices.length > 0 && (
            <div className="space-y-2">
              <Label>Services You Provide *</Label>
              <div className="grid grid-cols-2 gap-2 p-3 border rounded-lg bg-muted/50">
                {availableServices.map((service) => (
                  <label key={service} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedServices.includes(service)}
                      onCheckedChange={() => toggleService(service)}
                    />
                    <span className="text-sm">{service}</span>
                  </label>
                ))}
              </div>
              {errors.service_types && (
                <p className="text-sm text-destructive">{errors.service_types.message}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Capacity Needed *</Label>
              <Input 
                type="number" 
                min={1}
                {...register("capacity_needed", { valueAsNumber: true })}
              />
              {errors.capacity_needed && (
                <p className="text-sm text-destructive">{errors.capacity_needed.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Urgency</Label>
              <Select 
                value={watch("urgency")} 
                onValueChange={(val) => setValue("urgency", val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="urgent">Urgent (within 2 weeks)</SelectItem>
                  <SelectItem value="immediate">Immediate Need</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Message to County Board</Label>
            <Textarea 
              placeholder="Introduce your agency and explain why you'd be a good fit for referrals..."
              {...register("message")}
            />
          </div>

          <div className="space-y-2">
            <Label>Your Contact Name *</Label>
            <Input 
              placeholder="Your name"
              {...register("contact_name")}
            />
            {errors.contact_name && (
              <p className="text-sm text-destructive">{errors.contact_name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Contact Email *</Label>
              <Input 
                type="email"
                placeholder="you@agency.com"
                {...register("contact_email")}
              />
              {errors.contact_email && (
                <p className="text-sm text-destructive">{errors.contact_email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Contact Phone</Label>
              <Input 
                type="tel"
                placeholder="(555) 123-4567"
                {...register("contact_phone")}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
