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
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { PROVIDER_TYPES_LIST } from "@/constants/providerTypes";
import { OHIO_COUNTIES } from "@/constants/ohioCounties";

const formSchema = z.object({
  provider_type: z.string().min(1, "Provider type is required"),
  service_type: z.string().min(1, "Service type is required"),
  capacity_available: z.number().min(1, "Must have at least 1 opening"),
  county: z.string().optional(),
  description: z.string().optional(),
  requirements: z.string().optional(),
  contact_email: z.string().email().optional().or(z.literal("")),
  contact_phone: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface CapacityListingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  editListing?: any;
}

const SERVICE_TYPES: Record<string, string[]> = {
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

export function CapacityListingForm({ open, onOpenChange, onSuccess, editListing }: CapacityListingFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedProviderType, setSelectedProviderType] = useState(editListing?.provider_type || "");

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      provider_type: editListing?.provider_type || "",
      service_type: editListing?.service_type || "",
      capacity_available: editListing?.capacity_available || 1,
      county: editListing?.county || "",
      description: editListing?.description || "",
      requirements: editListing?.requirements || "",
      contact_email: editListing?.contact_email || "",
      contact_phone: editListing?.contact_phone || "",
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!user) {
      toast.error("Please sign in to create a listing");
      return;
    }

    setLoading(true);
    try {
      if (editListing) {
        const { error } = await supabase
          .from("provider_capacity_listings")
          .update({
            provider_type: data.provider_type,
            service_type: data.service_type,
            capacity_available: data.capacity_available,
            county: data.county || null,
            description: data.description || null,
            requirements: data.requirements || null,
            contact_email: data.contact_email || null,
            contact_phone: data.contact_phone || null,
            status: "active",
          })
          .eq("id", editListing.id);
        if (error) throw error;
        toast.success("Capacity listing updated");
      } else {
        const { error } = await supabase
          .from("provider_capacity_listings")
          .insert({
            provider_type: data.provider_type,
            service_type: data.service_type,
            capacity_available: data.capacity_available,
            county: data.county || null,
            description: data.description || null,
            requirements: data.requirements || null,
            contact_email: data.contact_email || null,
            contact_phone: data.contact_phone || null,
            user_id: user.id,
            status: "active",
          });
        if (error) throw error;
        toast.success("Capacity listing created");
      }

      reset();
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to save listing");
    } finally {
      setLoading(false);
    }
  };

  const availableServices = selectedProviderType ? SERVICE_TYPES[selectedProviderType] || [] : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editListing ? "Edit" : "Post"} Capacity Listing</DialogTitle>
          <DialogDescription>
            Let County Boards and SSAs know you have openings available
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Provider Type *</Label>
            <Select 
              value={selectedProviderType} 
              onValueChange={(val) => {
                setSelectedProviderType(val);
                setValue("provider_type", val);
                setValue("service_type", "");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select provider type" />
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

          <div className="space-y-2">
            <Label>Service Type *</Label>
            <Select 
              value={watch("service_type")} 
              onValueChange={(val) => setValue("service_type", val)}
              disabled={!selectedProviderType}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select service type" />
              </SelectTrigger>
              <SelectContent>
                {availableServices.map((service) => (
                  <SelectItem key={service} value={service}>
                    {service}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.service_type && (
              <p className="text-sm text-destructive">{errors.service_type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Openings Available *</Label>
              <Input 
                type="number" 
                min={1}
                {...register("capacity_available", { valueAsNumber: true })}
              />
              {errors.capacity_available && (
                <p className="text-sm text-destructive">{errors.capacity_available.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>County</Label>
              <Select 
                value={watch("county")} 
                onValueChange={(val) => setValue("county", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select county" />
                </SelectTrigger>
                <SelectContent>
                  {OHIO_COUNTIES.map((county) => (
                    <SelectItem key={county} value={county}>
                      {county}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
              placeholder="Describe your services and what makes your agency unique..."
              {...register("description")}
            />
          </div>

          <div className="space-y-2">
            <Label>Requirements / Preferences</Label>
            <Textarea 
              placeholder="Any specific requirements or preferences for referrals..."
              {...register("requirements")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Contact Email</Label>
              <Input 
                type="email"
                placeholder="referrals@agency.com"
                {...register("contact_email")}
              />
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
              {loading ? "Saving..." : editListing ? "Update Listing" : "Post Listing"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
