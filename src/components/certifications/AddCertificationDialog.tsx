import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format, addMonths } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";

interface CertificationType {
  id: string;
  name: string;
  validity_months: number;
}

interface AddCertificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CertificationFormData) => Promise<void>;
  certificationTypes: CertificationType[];
  initialData?: CertificationFormData & { id?: string };
  preselectedTypeId?: string;
}

export interface CertificationFormData {
  certification_type_id: string;
  issue_date: Date | undefined;
  expiration_date: Date | undefined;
  certificate_number: string;
  issuing_organization: string;
}

export function AddCertificationDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  certificationTypes,
  initialData,
  preselectedTypeId
}: AddCertificationDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CertificationFormData>(
    initialData || {
      certification_type_id: preselectedTypeId || "",
      issue_date: undefined,
      expiration_date: undefined,
      certificate_number: "",
      issuing_organization: "",
    }
  );

  useEffect(() => {
    if (preselectedTypeId && !initialData) {
      setFormData(prev => ({ ...prev, certification_type_id: preselectedTypeId }));
    }
  }, [preselectedTypeId, initialData]);

  // Auto-calculate expiration date based on issue date and certification type
  useEffect(() => {
    if (formData.issue_date && formData.certification_type_id) {
      const certType = certificationTypes.find(ct => ct.id === formData.certification_type_id);
      if (certType) {
        const expiration = addMonths(formData.issue_date, certType.validity_months);
        setFormData(prev => ({ ...prev, expiration_date: expiration }));
      }
    }
  }, [formData.issue_date, formData.certification_type_id, certificationTypes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.certification_type_id || !formData.issue_date || !formData.expiration_date) return;

    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({
        certification_type_id: "",
        issue_date: undefined,
        expiration_date: undefined,
        certificate_number: "",
        issuing_organization: "",
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const selectedCertType = certificationTypes.find(ct => ct.id === formData.certification_type_id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initialData?.id ? "Edit Certification" : "Add Certification"}</DialogTitle>
          <DialogDescription>
            Enter the certification details below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Certification Type *</Label>
            <Select
              value={formData.certification_type_id}
              onValueChange={(v) => setFormData(prev => ({ ...prev, certification_type_id: v }))}
              disabled={!!preselectedTypeId || !!initialData?.id}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select certification..." />
              </SelectTrigger>
              <SelectContent>
                {certificationTypes.map((ct) => (
                  <SelectItem key={ct.id} value={ct.id}>{ct.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Issue Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.issue_date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.issue_date ? format(formData.issue_date, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.issue_date}
                  onSelect={(date) => setFormData(prev => ({ ...prev, issue_date: date }))}
                  disabled={(date) => date > new Date()}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Expiration Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.expiration_date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.expiration_date ? format(formData.expiration_date, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.expiration_date}
                  onSelect={(date) => setFormData(prev => ({ ...prev, expiration_date: date }))}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            {selectedCertType && (
              <p className="text-xs text-muted-foreground">
                Auto-calculated: {selectedCertType.validity_months} months from issue date
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="certificate_number">Certificate Number</Label>
            <Input
              id="certificate_number"
              value={formData.certificate_number}
              onChange={(e) => setFormData(prev => ({ ...prev, certificate_number: e.target.value }))}
              placeholder="e.g., CPR-2024-12345"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="issuing_organization">Issuing Organization</Label>
            <Input
              id="issuing_organization"
              value={formData.issuing_organization}
              onChange={(e) => setFormData(prev => ({ ...prev, issuing_organization: e.target.value }))}
              placeholder="e.g., American Red Cross"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !formData.certification_type_id || !formData.issue_date || !formData.expiration_date}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {initialData?.id ? "Save Changes" : "Add Certification"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
