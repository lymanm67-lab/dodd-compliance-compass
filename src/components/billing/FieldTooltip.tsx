import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FieldTooltipProps {
  content: string;
  className?: string;
}

export function FieldTooltip({ content, className = "" }: FieldTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className={`h-3.5 w-3.5 text-muted-foreground hover:text-foreground cursor-help inline-block ml-1 ${className}`} />
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-xs">
        <p>{content}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// Common billing field tooltips
export const BILLING_TOOLTIPS = {
  serviceCode: "HCPCS/CPT code for the service rendered. Common Ohio HCBS codes: T2021 (Day Hab), T1019 (Homemaker), H2015 (Supported Employment).",
  taxonomyCode: "Provider taxonomy code identifying your specialty. Common IDD: 251S00000X (Community Based), 261QM0801X (Mental Health).",
  npi: "10-digit National Provider Identifier assigned by CMS. Required for all electronic claims.",
  unitRate: "The per-unit reimbursement rate as defined in your MCO contract or the Ohio Medicaid fee schedule.",
  units: "Number of service units based on the time increment (typically 15-min or hourly). Check your waiver for unit definitions.",
  diagnosisCodes: "ICD-10 diagnosis codes. Primary diagnosis should relate to intellectual/developmental disability (e.g., F70-F79).",
  placeOfService: "CMS Place of Service code. Common: 12 (Home), 99 (Other), 14 (Group Home), 53 (Community Mental Health Center).",
  authorizationNumber: "Prior authorization number from the MCO. Most HCBS services require active authorization before rendering.",
  claimNumber: "Unique identifier for this claim. Auto-generated if left blank.",
  mcoName: "Managed Care Organization processing this claim. Ohio MCOs: Buckeye, CareSource, Molina, UHC, Aetna, AmeriHealth Caritas.",
  payerType: "Primary payer category. Most IDD services bill to Medicaid through the MCO.",
} as const;
