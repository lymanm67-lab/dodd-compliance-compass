import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
  isDemo?: boolean;
}

const SERVICE_TYPES = [
  // DD Waiver Services
  "HPC - Homemaker Personal Care",
  "Respite - In-Home",
  "Respite - Camp",
  "Adult Day Support",
  "Vocational Habilitation",
  "Remote Support",
  "Transportation",
  // Home Health Services
  "G0299 - Skilled Nursing (RN)",
  "G0300 - Skilled Nursing (LPN)",
  "T1019 - Personal Care Services",
  "T1021 - Home Health Aide",
  "97110 - Physical Therapy",
  "97530 - Occupational Therapy",
  "92507 - Speech Therapy",
  // Legacy Nursing (DD)
  "Nursing - RN",
  "Nursing - LPN",
];

interface QuickAddClaimFormProps {
  onClaimAdded?: () => void;
}

export function QuickAddClaimForm({ onClaimAdded }: QuickAddClaimFormProps) {
  const [claims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    serviceDate: new Date().toISOString().split("T")[0],
    serviceType: SERVICE_TYPES[0],
    amount: "",
    units: "1",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clientName || !formData.serviceDate || !formData.amount) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const newClaim: Claim = {
        id: crypto.randomUUID(),
        serviceDate: formData.serviceDate,
        submittedDate: new Date().toISOString().split("T")[0],
        clientName: formData.clientName,
        serviceType: formData.serviceType,
        amount: Number(formData.amount),
        units: Number(formData.units) || 1,
        status: "pending",
        evvMatched: true,
        isDemo: false, // User-entered data is NOT demo data
      };

      setClaims([newClaim, ...claims]);
      
      // Reset form
      setFormData({
        clientName: "",
        serviceDate: new Date().toISOString().split("T")[0],
        serviceType: SERVICE_TYPES[0],
        amount: "",
        units: "1",
      });

      toast.success("Claim added successfully!");
      onClaimAdded?.();
    } catch (error) {
      toast.error("Failed to add claim");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="clientName" className="text-xs">Client Name *</Label>
          <Input
            id="clientName"
            placeholder="Enter client name"
            value={formData.clientName}
            onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
            className="h-9"
          />
        </div>
        
        <div className="space-y-1.5">
          <Label htmlFor="serviceDate" className="text-xs">Service Date *</Label>
          <Input
            id="serviceDate"
            type="date"
            value={formData.serviceDate}
            onChange={(e) => setFormData({ ...formData, serviceDate: e.target.value })}
            className="h-9"
          />
        </div>
        
        <div className="space-y-1.5">
          <Label htmlFor="serviceType" className="text-xs">Service Type</Label>
          <Select
            value={formData.serviceType}
            onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Select service" />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="amount" className="text-xs">Amount ($) *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="h-9"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="units" className="text-xs">Units</Label>
            <Input
              id="units"
              type="number"
              min="1"
              placeholder="1"
              value={formData.units}
              onChange={(e) => setFormData({ ...formData, units: e.target.value })}
              className="h-9"
            />
          </div>
        </div>
      </div>
      
      <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        Add Claim
      </Button>
    </form>
  );
}
