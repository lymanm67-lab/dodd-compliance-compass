import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ProviderTypeId, PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { Building2, Users, Clock, Shield, MapPin, FileText, DollarSign, Truck, Calendar, Bell, Sparkles, Target, CheckCircle2 } from "lucide-react";

interface StepProps {
  formData: Record<string, any>;
  updateFormData: (field: string, value: any) => void;
  providerType: ProviderTypeId;
}

// Agency Info Step (common)
export function AgencyInfoStep({ formData, updateFormData, providerType }: StepProps) {
  const config = PROVIDER_TYPE_CONFIG[providerType];
  const Icon = config.icon;
  
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className={`w-8 h-8 rounded-lg ${config.bgColor} flex items-center justify-center`}>
            <Icon className={`w-4 h-4 ${config.color}`} />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Tell us about your organization</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Basic information for your {config.shortLabel} operation
        </p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="agencyName">Organization Name</Label>
          <Input
            id="agencyName"
            placeholder={`e.g., ${config.shortLabel === "ICF" ? "Valley View Care Center" : "Sunshine Care Services"}`}
            value={formData.agencyName || ""}
            onChange={(e) => updateFormData("agencyName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="agencySize">Organization Size</Label>
          <select
            id="agencySize"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.agencySize || ""}
            onChange={(e) => updateFormData("agencySize", e.target.value)}
          >
            <option value="">Select size...</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-25">11-25 employees</option>
            <option value="26-50">26-50 employees</option>
            <option value="51-100">51-100 employees</option>
            <option value="100+">100+ employees</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Your Role</Label>
          <select
            id="role"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.role || ""}
            onChange={(e) => updateFormData("role", e.target.value)}
          >
            <option value="">Select role...</option>
            <option value="owner">Owner/Administrator</option>
            <option value="director">Director of Operations</option>
            <option value="compliance">Compliance Manager</option>
            <option value="admin">Administrative Staff</option>
            <option value="provider">Direct Service Provider</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// Facility Setup (ICF)
export function FacilitySetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Facility Configuration</h3>
        <p className="text-sm text-muted-foreground">Configure your ICF bed capacity and location</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="bedCount">Licensed Bed Count</Label>
          <Input
            id="bedCount"
            type="number"
            placeholder="e.g., 16"
            value={formData.bedCount || ""}
            onChange={(e) => updateFormData("bedCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="facilityAddress">Facility Address</Label>
          <Input
            id="facilityAddress"
            placeholder="123 Main St, Columbus, OH 43215"
            value={formData.facilityAddress || ""}
            onChange={(e) => updateFormData("facilityAddress", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="licenseNumber">DODD License Number</Label>
          <Input
            id="licenseNumber"
            placeholder="e.g., ICF-12345"
            value={formData.licenseNumber || ""}
            onChange={(e) => updateFormData("licenseNumber", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// Staffing Ratios (ICF)
export function StaffingRatiosStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Staffing & Licensing</h3>
        <p className="text-sm text-muted-foreground">Configure nurse staffing requirements</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="rnCount">Registered Nurses (RN)</Label>
          <Input
            id="rnCount"
            type="number"
            placeholder="e.g., 4"
            value={formData.rnCount || ""}
            onChange={(e) => updateFormData("rnCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lpnCount">Licensed Practical Nurses (LPN)</Label>
          <Input
            id="lpnCount"
            type="number"
            placeholder="e.g., 8"
            value={formData.lpnCount || ""}
            onChange={(e) => updateFormData("lpnCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dspCount">Direct Support Professionals</Label>
          <Input
            id="dspCount"
            type="number"
            placeholder="e.g., 20"
            value={formData.dspCount || ""}
            onChange={(e) => updateFormData("dspCount", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// Home Setup (Group Home)
export function HomeSetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Home Configuration</h3>
        <p className="text-sm text-muted-foreground">Set up your group home details</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="homeBeds">Number of Beds</Label>
          <select
            id="homeBeds"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.homeBeds || ""}
            onChange={(e) => updateFormData("homeBeds", e.target.value)}
          >
            <option value="">Select...</option>
            {[1,2,3,4,5,6,7,8].map(n => (
              <option key={n} value={n}>{n} bed{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="homeAddress">Home Address</Label>
          <Input
            id="homeAddress"
            placeholder="123 Residential Ave, Columbus, OH 43215"
            value={formData.homeAddress || ""}
            onChange={(e) => updateFormData("homeAddress", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="homeType">Home Type</Label>
          <select
            id="homeType"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.homeType || ""}
            onChange={(e) => updateFormData("homeType", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="owned">Agency Owned</option>
            <option value="leased">Leased Property</option>
            <option value="client-owned">Client-Owned Home</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// EVV Setup (Multiple providers)
export function EVVSetupStep({ formData, updateFormData, providerType }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">EVV Configuration</h3>
        <p className="text-sm text-muted-foreground">Electronic Visit Verification setup</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="evvVendor">EVV System Vendor</Label>
          <select
            id="evvVendor"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.evvVendor || ""}
            onChange={(e) => updateFormData("evvVendor", e.target.value)}
          >
            <option value="">Select vendor...</option>
            <option value="sandata">Sandata (Ohio default)</option>
            <option value="tellus">Tellus</option>
            <option value="other">Other vendor</option>
            <option value="not-sure">Not sure yet</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="evvMethod">Primary Verification Method</Label>
          <select
            id="evvMethod"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.evvMethod || ""}
            onChange={(e) => updateFormData("evvMethod", e.target.value)}
          >
            <option value="">Select method...</option>
            <option value="mobile">Mobile App (GPS)</option>
            <option value="telephony">Telephony (Landline)</option>
            <option value="fob">Key Fob</option>
            <option value="mixed">Mixed Methods</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="evvTraining"
            checked={formData.evvTrainingComplete || false}
            onCheckedChange={(checked) => updateFormData("evvTrainingComplete", checked)}
          />
          <Label htmlFor="evvTraining" className="text-sm">
            Staff have completed EVV training
          </Label>
        </div>
      </div>
    </div>
  );
}

// Staff Scheduling (Group Home, Agency)
export function StaffSchedulingStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Staff Scheduling</h3>
        <p className="text-sm text-muted-foreground">Configure shifts and scheduling preferences</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="shiftPattern">Primary Shift Pattern</Label>
          <select
            id="shiftPattern"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.shiftPattern || ""}
            onChange={(e) => updateFormData("shiftPattern", e.target.value)}
          >
            <option value="">Select pattern...</option>
            <option value="8-hour">8-hour shifts (3 shifts/day)</option>
            <option value="12-hour">12-hour shifts (2 shifts/day)</option>
            <option value="split">Split shifts</option>
            <option value="flexible">Flexible scheduling</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="staffCount">Active Staff Members</Label>
          <Input
            id="staffCount"
            type="number"
            placeholder="e.g., 15"
            value={formData.staffCount || ""}
            onChange={(e) => updateFormData("staffCount", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="overtimeTracking"
            checked={formData.trackOvertime || false}
            onCheckedChange={(checked) => updateFormData("trackOvertime", checked)}
          />
          <Label htmlFor="overtimeTracking" className="text-sm">
            Enable overtime tracking alerts
          </Label>
        </div>
      </div>
    </div>
  );
}

// Host Family (Shared Living)
export function HostFamilyStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Host Family Configuration</h3>
        <p className="text-sm text-muted-foreground">Set up host family requirements</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="hostCount">Number of Host Families</Label>
          <Input
            id="hostCount"
            type="number"
            placeholder="e.g., 5"
            value={formData.hostCount || ""}
            onChange={(e) => updateFormData("hostCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="individualsServed">Individuals Served</Label>
          <Input
            id="individualsServed"
            type="number"
            placeholder="e.g., 8"
            value={formData.individualsServed || ""}
            onChange={(e) => updateFormData("individualsServed", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hostCertTracking"
            checked={formData.trackHostCerts || false}
            onCheckedChange={(checked) => updateFormData("trackHostCerts", checked)}
          />
          <Label htmlFor="hostCertTracking" className="text-sm">
            Track host family certification renewals
          </Label>
        </div>
      </div>
    </div>
  );
}

// Backup Care (Shared Living)
export function BackupCareStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Backup Care Planning</h3>
        <p className="text-sm text-muted-foreground">Configure backup provider arrangements</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="backupProviders">Number of Backup Providers</Label>
          <Input
            id="backupProviders"
            type="number"
            placeholder="e.g., 3"
            value={formData.backupProviders || ""}
            onChange={(e) => updateFormData("backupProviders", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="backupRequired"
            checked={formData.backupRequired || false}
            onCheckedChange={(checked) => updateFormData("backupRequired", checked)}
          />
          <Label htmlFor="backupRequired" className="text-sm">
            Require backup plan for each placement
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="emergencyProtocol"
            checked={formData.emergencyProtocol || false}
            onCheckedChange={(checked) => updateFormData("emergencyProtocol", checked)}
          />
          <Label htmlFor="emergencyProtocol" className="text-sm">
            Emergency protocol documented
          </Label>
        </div>
      </div>
    </div>
  );
}

// Self Employment (Independent)
export function SelfEmploymentStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Self-Employment Setup</h3>
        <p className="text-sm text-muted-foreground">Configure your independent provider business</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="taxIdType">Tax ID Type</Label>
          <select
            id="taxIdType"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.taxIdType || ""}
            onChange={(e) => updateFormData("taxIdType", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="ssn">SSN (Sole Proprietor)</option>
            <option value="ein">EIN (LLC/Corp)</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="hourlyRate">Typical Hourly Rate ($)</Label>
          <Input
            id="hourlyRate"
            type="number"
            placeholder="e.g., 18"
            value={formData.hourlyRate || ""}
            onChange={(e) => updateFormData("hourlyRate", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="taxTracking"
            checked={formData.trackTaxes || false}
            onCheckedChange={(checked) => updateFormData("trackTaxes", checked)}
          />
          <Label htmlFor="taxTracking" className="text-sm">
            Help me track quarterly tax estimates
          </Label>
        </div>
      </div>
    </div>
  );
}

// Service Areas (Independent, NEMT)
export function ServiceAreasStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Service Areas</h3>
        <p className="text-sm text-muted-foreground">Define your geographic coverage</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="primaryCounty">Primary County</Label>
          <Input
            id="primaryCounty"
            placeholder="e.g., Franklin"
            value={formData.primaryCounty || ""}
            onChange={(e) => updateFormData("primaryCounty", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="additionalCounties">Additional Counties (comma-separated)</Label>
          <Input
            id="additionalCounties"
            placeholder="e.g., Delaware, Licking, Fairfield"
            value={formData.additionalCounties || ""}
            onChange={(e) => updateFormData("additionalCounties", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxDistance">Maximum Travel Distance (miles)</Label>
          <Input
            id="maxDistance"
            type="number"
            placeholder="e.g., 30"
            value={formData.maxDistance || ""}
            onChange={(e) => updateFormData("maxDistance", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// MCO Enrollment (Home Health)
export function MCOEnrollmentStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">MCO Enrollment</h3>
        <p className="text-sm text-muted-foreground">Managed Care Organization setup</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Enrolled MCOs (check all that apply)</Label>
          <div className="space-y-2">
            {["Buckeye Health Plan", "CareSource", "Molina Healthcare", "United Healthcare", "Aetna Better Health", "AmeriHealth Caritas"].map((mco) => (
              <div key={mco} className="flex items-center space-x-2">
                <Checkbox
                  id={`mco-${mco}`}
                  checked={(formData.enrolledMCOs || []).includes(mco)}
                  onCheckedChange={(checked) => {
                    const current = formData.enrolledMCOs || [];
                    if (checked) {
                      updateFormData("enrolledMCOs", [...current, mco]);
                    } else {
                      updateFormData("enrolledMCOs", current.filter((m: string) => m !== mco));
                    }
                  }}
                />
                <Label htmlFor={`mco-${mco}`} className="text-sm">{mco}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// POC Documentation (Home Health)
export function POCDocumentationStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Plan of Care Setup</h3>
        <p className="text-sm text-muted-foreground">Configure POC documentation workflow</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="pocSystem">POC Documentation System</Label>
          <select
            id="pocSystem"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.pocSystem || ""}
            onChange={(e) => updateFormData("pocSystem", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="kinnser">Kinnser/WellSky</option>
            <option value="axxess">Axxess</option>
            <option value="homecare">HomeCare HomeBase</option>
            <option value="manual">Paper/Manual</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="pocReminders"
            checked={formData.pocReminders || false}
            onCheckedChange={(checked) => updateFormData("pocReminders", checked)}
          />
          <Label htmlFor="pocReminders" className="text-sm">
            Enable POC expiration reminders
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="physicianOrders"
            checked={formData.trackPhysicianOrders || false}
            onCheckedChange={(checked) => updateFormData("trackPhysicianOrders", checked)}
          />
          <Label htmlFor="physicianOrders" className="text-sm">
            Track physician order signatures
          </Label>
        </div>
      </div>
    </div>
  );
}

// PCSA Relationships (Youth Housing)
export function PCSARelationshipsStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">PCSA Relationships</h3>
        <p className="text-sm text-muted-foreground">Configure county agency partnerships</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="primaryPCSA">Primary PCSA County</Label>
          <Input
            id="primaryPCSA"
            placeholder="e.g., Franklin County Children Services"
            value={formData.primaryPCSA || ""}
            onChange={(e) => updateFormData("primaryPCSA", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="additionalPCSAs">Additional PCSA Relationships</Label>
          <Input
            id="additionalPCSAs"
            placeholder="e.g., Delaware, Licking"
            value={formData.additionalPCSAs || ""}
            onChange={(e) => updateFormData("additionalPCSAs", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="qrtpLicense">QRTP License Number</Label>
          <Input
            id="qrtpLicense"
            placeholder="e.g., QRTP-12345"
            value={formData.qrtpLicense || ""}
            onChange={(e) => updateFormData("qrtpLicense", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// Referral Tracking (Youth Housing)
export function ReferralTrackingStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Referral Tracking</h3>
        <p className="text-sm text-muted-foreground">Set up referral and placement workflow</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currentCapacity">Current Bed Capacity</Label>
          <Input
            id="currentCapacity"
            type="number"
            placeholder="e.g., 12"
            value={formData.currentCapacity || ""}
            onChange={(e) => updateFormData("currentCapacity", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="avgStay">Average Length of Stay (months)</Label>
          <Input
            id="avgStay"
            type="number"
            placeholder="e.g., 6"
            value={formData.avgStay || ""}
            onChange={(e) => updateFormData("avgStay", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="referralAlerts"
            checked={formData.referralAlerts || false}
            onCheckedChange={(checked) => updateFormData("referralAlerts", checked)}
          />
          <Label htmlFor="referralAlerts" className="text-sm">
            Notify me of new referral opportunities
          </Label>
        </div>
      </div>
    </div>
  );
}

// Outcomes Setup (Youth Housing)
export function OutcomesSetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Outcomes Tracking</h3>
        <p className="text-sm text-muted-foreground">Configure success metrics tracking</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Key Outcomes to Track</Label>
          <div className="space-y-2">
            {["Education completion", "Employment placement", "Housing stability", "Family reunification", "Independent living"].map((outcome) => (
              <div key={outcome} className="flex items-center space-x-2">
                <Checkbox
                  id={`outcome-${outcome}`}
                  checked={(formData.trackedOutcomes || []).includes(outcome)}
                  onCheckedChange={(checked) => {
                    const current = formData.trackedOutcomes || [];
                    if (checked) {
                      updateFormData("trackedOutcomes", [...current, outcome]);
                    } else {
                      updateFormData("trackedOutcomes", current.filter((o: string) => o !== outcome));
                    }
                  }}
                />
                <Label htmlFor={`outcome-${outcome}`} className="text-sm">{outcome}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Caregiver Credentialing (Agency)
export function CaregiverCredentialingStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Caregiver Credentials</h3>
        <p className="text-sm text-muted-foreground">Set up staff certification tracking</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="caregiverCount">Active Caregivers</Label>
          <Input
            id="caregiverCount"
            type="number"
            placeholder="e.g., 25"
            value={formData.caregiverCount || ""}
            onChange={(e) => updateFormData("caregiverCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Required Certifications to Track</Label>
          <div className="space-y-2">
            {["CPR/First Aid", "DODD 40hr Training", "Medication Administration", "Behavioral Support", "Background Check"].map((cert) => (
              <div key={cert} className="flex items-center space-x-2">
                <Checkbox
                  id={`cert-${cert}`}
                  checked={(formData.trackedCerts || []).includes(cert)}
                  onCheckedChange={(checked) => {
                    const current = formData.trackedCerts || [];
                    if (checked) {
                      updateFormData("trackedCerts", [...current, cert]);
                    } else {
                      updateFormData("trackedCerts", current.filter((c: string) => c !== cert));
                    }
                  }}
                />
                <Label htmlFor={`cert-${cert}`} className="text-sm">{cert}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Service Types (Agency)
export function ServiceTypesStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Service Types</h3>
        <p className="text-sm text-muted-foreground">Configure services you provide</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Services Offered</Label>
          <div className="space-y-2">
            {["Homemaker/Personal Care", "Supported Employment", "Remote Support", "Transportation", "Respite Care", "Adult Day Support"].map((service) => (
              <div key={service} className="flex items-center space-x-2">
                <Checkbox
                  id={`service-${service}`}
                  checked={(formData.servicesOffered || []).includes(service)}
                  onCheckedChange={(checked) => {
                    const current = formData.servicesOffered || [];
                    if (checked) {
                      updateFormData("servicesOffered", [...current, service]);
                    } else {
                      updateFormData("servicesOffered", current.filter((s: string) => s !== service));
                    }
                  }}
                />
                <Label htmlFor={`service-${service}`} className="text-sm">{service}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Beneficiary Setup (Money Manager)
export function BeneficiarySetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Beneficiary Management</h3>
        <p className="text-sm text-muted-foreground">Configure client portfolio settings</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="beneficiaryCount">Current Beneficiaries</Label>
          <Input
            id="beneficiaryCount"
            type="number"
            placeholder="e.g., 50"
            value={formData.beneficiaryCount || ""}
            onChange={(e) => updateFormData("beneficiaryCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="avgMonthlyFee">Average Monthly Fee per Beneficiary ($)</Label>
          <Input
            id="avgMonthlyFee"
            type="number"
            placeholder="e.g., 75"
            value={formData.avgMonthlyFee || ""}
            onChange={(e) => updateFormData("avgMonthlyFee", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="repPayee"
            checked={formData.isRepPayee || false}
            onCheckedChange={(checked) => updateFormData("isRepPayee", checked)}
          />
          <Label htmlFor="repPayee" className="text-sm">
            Serve as Representative Payee
          </Label>
        </div>
      </div>
    </div>
  );
}

// Billing Cycles (Money Manager)
export function BillingCyclesStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Billing Cycles</h3>
        <p className="text-sm text-muted-foreground">Set up monthly billing workflow</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="billingDay">Monthly Billing Day</Label>
          <select
            id="billingDay"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.billingDay || ""}
            onChange={(e) => updateFormData("billingDay", e.target.value)}
          >
            <option value="">Select day...</option>
            <option value="1">1st of month</option>
            <option value="15">15th of month</option>
            <option value="last">Last day of month</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="autoInvoice"
            checked={formData.autoInvoice || false}
            onCheckedChange={(checked) => updateFormData("autoInvoice", checked)}
          />
          <Label htmlFor="autoInvoice" className="text-sm">
            Enable automated invoice generation
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="statementReminders"
            checked={formData.statementReminders || false}
            onCheckedChange={(checked) => updateFormData("statementReminders", checked)}
          />
          <Label htmlFor="statementReminders" className="text-sm">
            Send monthly statement reminders
          </Label>
        </div>
      </div>
    </div>
  );
}

// Fleet Info (NEMT)
export function FleetInfoStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Fleet Information</h3>
        <p className="text-sm text-muted-foreground">Configure vehicles and drivers</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="vehicleCount">Number of Vehicles</Label>
          <Input
            id="vehicleCount"
            type="number"
            placeholder="e.g., 8"
            value={formData.vehicleCount || ""}
            onChange={(e) => updateFormData("vehicleCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="driverCount">Number of Drivers</Label>
          <Input
            id="driverCount"
            type="number"
            placeholder="e.g., 12"
            value={formData.driverCount || ""}
            onChange={(e) => updateFormData("driverCount", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Vehicle Types</Label>
          <div className="space-y-2">
            {["Sedan/Car", "Minivan", "Wheelchair Van", "Stretcher Van"].map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`vehicle-${type}`}
                  checked={(formData.vehicleTypes || []).includes(type)}
                  onCheckedChange={(checked) => {
                    const current = formData.vehicleTypes || [];
                    if (checked) {
                      updateFormData("vehicleTypes", [...current, type]);
                    } else {
                      updateFormData("vehicleTypes", current.filter((v: string) => v !== type));
                    }
                  }}
                />
                <Label htmlFor={`vehicle-${type}`} className="text-sm">{type}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Routing Setup (NEMT)
export function RoutingSetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Service Area & Routing</h3>
        <p className="text-sm text-muted-foreground">Define coverage areas</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="primaryServiceArea">Primary Service Area</Label>
          <Input
            id="primaryServiceArea"
            placeholder="e.g., Central Ohio"
            value={formData.primaryServiceArea || ""}
            onChange={(e) => updateFormData("primaryServiceArea", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxTripDistance">Maximum Trip Distance (miles)</Label>
          <Input
            id="maxTripDistance"
            type="number"
            placeholder="e.g., 50"
            value={formData.maxTripDistance || ""}
            onChange={(e) => updateFormData("maxTripDistance", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="routeOptimization"
            checked={formData.routeOptimization || false}
            onCheckedChange={(checked) => updateFormData("routeOptimization", checked)}
          />
          <Label htmlFor="routeOptimization" className="text-sm">
            Enable route optimization suggestions
          </Label>
        </div>
      </div>
    </div>
  );
}

// Medicaid Billing (NEMT)
export function MedicaidBillingStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Medicaid Billing</h3>
        <p className="text-sm text-muted-foreground">Set up trip billing configuration</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nemtBroker">NEMT Broker</Label>
          <select
            id="nemtBroker"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.nemtBroker || ""}
            onChange={(e) => updateFormData("nemtBroker", e.target.value)}
          >
            <option value="">Select broker...</option>
            <option value="modivcare">ModivCare</option>
            <option value="mtm">MTM</option>
            <option value="southeastrans">Southeastrans</option>
            <option value="direct">Direct Medicaid billing</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="npi">Provider NPI</Label>
          <Input
            id="npi"
            placeholder="e.g., 1234567890"
            value={formData.npi || ""}
            onChange={(e) => updateFormData("npi", e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="tripLogging"
            checked={formData.tripLogging || false}
            onCheckedChange={(checked) => updateFormData("tripLogging", checked)}
          />
          <Label htmlFor="tripLogging" className="text-sm">
            Enable automated trip logging
          </Label>
        </div>
      </div>
    </div>
  );
}

// Program Setup (Adult Day)
export function ProgramSetupStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Program Setup</h3>
        <p className="text-sm text-muted-foreground">Configure capacity and operating hours</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="dailyCapacity">Daily Participant Capacity</Label>
          <Input
            id="dailyCapacity"
            type="number"
            placeholder="e.g., 30"
            value={formData.dailyCapacity || ""}
            onChange={(e) => updateFormData("dailyCapacity", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="openTime">Opening Time</Label>
            <Input
              id="openTime"
              type="time"
              value={formData.openTime || ""}
              onChange={(e) => updateFormData("openTime", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="closeTime">Closing Time</Label>
            <Input
              id="closeTime"
              type="time"
              value={formData.closeTime || ""}
              onChange={(e) => updateFormData("closeTime", e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Operating Days</Label>
          <div className="flex flex-wrap gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day} className="flex items-center space-x-1">
                <Checkbox
                  id={`day-${day}`}
                  checked={(formData.operatingDays || []).includes(day)}
                  onCheckedChange={(checked) => {
                    const current = formData.operatingDays || [];
                    if (checked) {
                      updateFormData("operatingDays", [...current, day]);
                    } else {
                      updateFormData("operatingDays", current.filter((d: string) => d !== day));
                    }
                  }}
                />
                <Label htmlFor={`day-${day}`} className="text-xs">{day}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Transportation Config (Adult Day)
export function TransportationConfigStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Transportation</h3>
        <p className="text-sm text-muted-foreground">Set up participant transportation</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="transportOption">Transportation Model</Label>
          <select
            id="transportOption"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.transportOption || ""}
            onChange={(e) => updateFormData("transportOption", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="provided">Program-provided transportation</option>
            <option value="contracted">Contracted NEMT provider</option>
            <option value="family">Family/guardian responsible</option>
            <option value="mixed">Mixed (varies by participant)</option>
          </select>
        </div>
        {(formData.transportOption === "provided" || formData.transportOption === "mixed") && (
          <div className="space-y-2">
            <Label htmlFor="programVehicles">Program Vehicles</Label>
            <Input
              id="programVehicles"
              type="number"
              placeholder="e.g., 3"
              value={formData.programVehicles || ""}
              onChange={(e) => updateFormData("programVehicles", e.target.value)}
            />
          </div>
        )}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="transportTracking"
            checked={formData.transportTracking || false}
            onCheckedChange={(checked) => updateFormData("transportTracking", checked)}
          />
          <Label htmlFor="transportTracking" className="text-sm">
            Track participant pickup/dropoff times
          </Label>
        </div>
      </div>
    </div>
  );
}

// Daily Programming (Adult Day)
export function DailyProgrammingStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Daily Programming</h3>
        <p className="text-sm text-muted-foreground">Configure activity schedules</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Program Focus Areas</Label>
          <div className="space-y-2">
            {["Socialization", "Life Skills", "Physical Activity", "Arts & Crafts", "Community Integration", "Vocational Training"].map((area) => (
              <div key={area} className="flex items-center space-x-2">
                <Checkbox
                  id={`program-${area}`}
                  checked={(formData.programFocus || []).includes(area)}
                  onCheckedChange={(checked) => {
                    const current = formData.programFocus || [];
                    if (checked) {
                      updateFormData("programFocus", [...current, area]);
                    } else {
                      updateFormData("programFocus", current.filter((p: string) => p !== area));
                    }
                  }}
                />
                <Label htmlFor={`program-${area}`} className="text-sm">{area}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="mealsProvided"
            checked={formData.mealsProvided || false}
            onCheckedChange={(checked) => updateFormData("mealsProvided", checked)}
          />
          <Label htmlFor="mealsProvided" className="text-sm">
            Program provides meals
          </Label>
        </div>
      </div>
    </div>
  );
}

// Compliance Calendar (ICF, common)
export function ComplianceCalendarStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Compliance Calendar</h3>
        <p className="text-sm text-muted-foreground">Set up survey and inspection reminders</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="lastSurvey">Last Survey/Inspection Date</Label>
          <Input
            id="lastSurvey"
            type="date"
            value={formData.lastSurvey || ""}
            onChange={(e) => updateFormData("lastSurvey", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="surveyCycle">Survey Cycle</Label>
          <select
            id="surveyCycle"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.surveyCycle || ""}
            onChange={(e) => updateFormData("surveyCycle", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="annual">Annual</option>
            <option value="biennial">Every 2 years</option>
            <option value="triennial">Every 3 years</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="mockSurvey"
            checked={formData.scheduleMockSurvey || false}
            onCheckedChange={(checked) => updateFormData("scheduleMockSurvey", checked)}
          />
          <Label htmlFor="mockSurvey" className="text-sm">
            Remind me to schedule mock surveys
          </Label>
        </div>
      </div>
    </div>
  );
}

// Notifications Step (common)
export function NotificationsStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Notification Preferences</h3>
        <p className="text-sm text-muted-foreground">Stay on top of compliance deadlines</p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">Email Notifications</p>
              <p className="text-sm text-muted-foreground">Receive alerts via email</p>
            </div>
          </div>
          <Checkbox
            checked={formData.enableEmailNotifications ?? true}
            onCheckedChange={(checked) => updateFormData("enableEmailNotifications", checked)}
          />
        </div>
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">Push Notifications</p>
              <p className="text-sm text-muted-foreground">Get instant alerts on your device</p>
            </div>
          </div>
          <Checkbox
            checked={formData.enablePushNotifications ?? true}
            onCheckedChange={(checked) => updateFormData("enablePushNotifications", checked)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reminderDays">Certification expiration reminder</Label>
          <select
            id="reminderDays"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.reminderDays || "30"}
            onChange={(e) => updateFormData("reminderDays", e.target.value)}
          >
            <option value="7">7 days before</option>
            <option value="14">14 days before</option>
            <option value="30">30 days before</option>
            <option value="60">60 days before</option>
            <option value="90">90 days before</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// Goals Step (common)
export function GoalsStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground">Set your compliance goals</h3>
        <p className="text-sm text-muted-foreground">What do you want to achieve?</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="primaryGoal">Primary Goal</Label>
          <select
            id="primaryGoal"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.primaryGoal || ""}
            onChange={(e) => updateFormData("primaryGoal", e.target.value)}
          >
            <option value="">Select your main goal...</option>
            <option value="audit-ready">Get audit-ready</option>
            <option value="training">Improve staff training compliance</option>
            <option value="documentation">Organize documentation</option>
            <option value="certifications">Track certifications</option>
            <option value="billing">Streamline billing</option>
            <option value="all">All of the above</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reviewDate">Next scheduled review (if known)</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="reviewDate"
              type="date"
              className="pl-10"
              value={formData.reviewDate || ""}
              onChange={(e) => updateFormData("reviewDate", e.target.value)}
            />
          </div>
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium text-foreground">You're all set!</p>
              <p className="text-sm text-muted-foreground">
                Click "Complete Setup" to start using your compliance command center.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
