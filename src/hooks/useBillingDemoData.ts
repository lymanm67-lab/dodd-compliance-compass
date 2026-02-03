import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const DEMO_CLAIMS = [
  {
    claim_number: "DEMO-CLM-2024-001",
    service_code: "T2021",
    service_description: "Day Habilitation - Adult",
    service_date_start: "2024-01-15",
    service_date_end: "2024-01-15",
    units: 8,
    unit_rate: 18.75,
    billed_amount: 150.00,
    paid_amount: 150.00,
    status: "paid",
    mco_name: "CareSource",
    payer_type: "mco",
    submission_date: "2024-01-20",
    payment_date: "2024-02-05",
  },
  {
    claim_number: "DEMO-CLM-2024-002",
    service_code: "T2017",
    service_description: "Residential Habilitation - HPC",
    service_date_start: "2024-01-16",
    service_date_end: "2024-01-16",
    units: 24,
    unit_rate: 12.50,
    billed_amount: 300.00,
    paid_amount: 300.00,
    status: "paid",
    mco_name: "Buckeye Health Plan",
    payer_type: "mco",
    submission_date: "2024-01-21",
    payment_date: "2024-02-10",
  },
  {
    claim_number: "DEMO-CLM-2024-003",
    service_code: "T2021",
    service_description: "Day Habilitation - Adult",
    service_date_start: "2024-01-17",
    service_date_end: "2024-01-17",
    units: 6,
    unit_rate: 18.75,
    billed_amount: 112.50,
    paid_amount: null,
    status: "pending",
    mco_name: "Molina Healthcare",
    payer_type: "mco",
    submission_date: "2024-01-22",
    payment_date: null,
  },
  {
    claim_number: "DEMO-CLM-2024-004",
    service_code: "T2025",
    service_description: "Supported Employment - Individual",
    service_date_start: "2024-01-18",
    service_date_end: "2024-01-18",
    units: 4,
    unit_rate: 22.00,
    billed_amount: 88.00,
    paid_amount: 88.00,
    status: "paid",
    mco_name: "UnitedHealthcare",
    payer_type: "mco",
    submission_date: "2024-01-23",
    payment_date: "2024-02-08",
  },
  {
    claim_number: "DEMO-CLM-2024-005",
    service_code: "T2017",
    service_description: "Residential Habilitation - HPC",
    service_date_start: "2024-01-19",
    service_date_end: "2024-01-19",
    units: 24,
    unit_rate: 12.50,
    billed_amount: 300.00,
    paid_amount: 0,
    status: "denied",
    mco_name: "CareSource",
    payer_type: "mco",
    submission_date: "2024-01-24",
    payment_date: null,
    denial_code: "CO-4",
    denial_reason: "Missing prior authorization",
  },
  {
    claim_number: "DEMO-CLM-2024-006",
    service_code: "T1019",
    service_description: "Personal Care - Level 1",
    service_date_start: "2024-01-20",
    service_date_end: "2024-01-20",
    units: 4,
    unit_rate: 16.25,
    billed_amount: 65.00,
    paid_amount: 65.00,
    status: "paid",
    mco_name: "Aetna Better Health",
    payer_type: "mco",
    submission_date: "2024-01-25",
    payment_date: "2024-02-12",
  },
  {
    claim_number: "DEMO-CLM-2024-007",
    service_code: "T2021",
    service_description: "Day Habilitation - Adult",
    service_date_start: "2024-01-22",
    service_date_end: "2024-01-22",
    units: 8,
    unit_rate: 18.75,
    billed_amount: 150.00,
    paid_amount: null,
    status: "submitted",
    mco_name: "AmeriHealth Caritas",
    payer_type: "mco",
    submission_date: "2024-01-27",
    payment_date: null,
  },
  {
    claim_number: "DEMO-CLM-2024-008",
    service_code: "T2017",
    service_description: "Residential Habilitation - HPC",
    service_date_start: "2024-01-23",
    service_date_end: "2024-01-23",
    units: 24,
    unit_rate: 12.50,
    billed_amount: 300.00,
    paid_amount: 275.00,
    adjustment_amount: 25.00,
    status: "paid",
    mco_name: "UnitedHealthcare",
    payer_type: "mco",
    submission_date: "2024-01-28",
    payment_date: "2024-02-15",
    notes: "Adjustment for duplicate billing",
  },
  {
    claim_number: "DEMO-CLM-2024-009",
    service_code: "T2025",
    service_description: "Supported Employment - Group",
    service_date_start: "2024-01-24",
    service_date_end: "2024-01-24",
    units: 6,
    unit_rate: 15.00,
    billed_amount: 90.00,
    paid_amount: null,
    status: "pending",
    mco_name: "Aetna Better Health",
    payer_type: "mco",
    submission_date: "2024-01-29",
    payment_date: null,
  },
  {
    claim_number: "DEMO-CLM-2024-010",
    service_code: "T1019",
    service_description: "Personal Care - Level 2",
    service_date_start: "2024-01-25",
    service_date_end: "2024-01-25",
    units: 6,
    unit_rate: 19.50,
    billed_amount: 117.00,
    paid_amount: 117.00,
    status: "paid",
    mco_name: "AmeriHealth Caritas",
    payer_type: "mco",
    submission_date: "2024-01-30",
    payment_date: "2024-02-18",
  },
  {
    claim_number: "DEMO-CLM-2024-011",
    service_code: "T2021",
    service_description: "Day Habilitation - Adult",
    service_date_start: "2024-01-26",
    service_date_end: "2024-01-26",
    units: 8,
    unit_rate: 18.75,
    billed_amount: 150.00,
    paid_amount: 150.00,
    status: "paid",
    mco_name: "Buckeye Health Plan",
    payer_type: "mco",
    submission_date: "2024-01-31",
    payment_date: "2024-02-20",
  },
  {
    claim_number: "DEMO-CLM-2024-012",
    service_code: "T2017",
    service_description: "Residential Habilitation - HPC",
    service_date_start: "2024-01-27",
    service_date_end: "2024-01-27",
    units: 24,
    unit_rate: 12.50,
    billed_amount: 300.00,
    paid_amount: null,
    status: "draft",
    mco_name: "Molina Healthcare",
    payer_type: "mco",
    submission_date: null,
    payment_date: null,
  },
  // Medical Transportation (NEMT) Claims
  {
    claim_number: "DEMO-CLM-2024-013",
    service_code: "A0080",
    service_description: "NEMT - Non-Emergency Transport (Per Trip)",
    service_date_start: "2024-01-28",
    service_date_end: "2024-01-28",
    units: 2,
    unit_rate: 35.00,
    billed_amount: 70.00,
    paid_amount: 70.00,
    status: "paid",
    mco_name: "CareSource",
    payer_type: "mco",
    submission_date: "2024-02-01",
    payment_date: "2024-02-18",
  },
  {
    claim_number: "DEMO-CLM-2024-014",
    service_code: "A0100",
    service_description: "NEMT - Mileage (Per Mile)",
    service_date_start: "2024-01-28",
    service_date_end: "2024-01-28",
    units: 45,
    unit_rate: 1.50,
    billed_amount: 67.50,
    paid_amount: 67.50,
    status: "paid",
    mco_name: "CareSource",
    payer_type: "mco",
    submission_date: "2024-02-01",
    payment_date: "2024-02-18",
  },
  {
    claim_number: "DEMO-CLM-2024-015",
    service_code: "A0130",
    service_description: "NEMT - Wheelchair Transport",
    service_date_start: "2024-01-29",
    service_date_end: "2024-01-29",
    units: 2,
    unit_rate: 65.00,
    billed_amount: 130.00,
    paid_amount: null,
    status: "pending",
    mco_name: "Buckeye Health Plan",
    payer_type: "mco",
    submission_date: "2024-02-02",
    payment_date: null,
  },
  // Shared Living Claims
  {
    claim_number: "DEMO-CLM-2024-016",
    service_code: "S5140",
    service_description: "Shared Living - Daily Rate",
    service_date_start: "2024-01-01",
    service_date_end: "2024-01-31",
    units: 31,
    unit_rate: 145.00,
    billed_amount: 4495.00,
    paid_amount: 4495.00,
    status: "paid",
    mco_name: "UnitedHealthcare",
    payer_type: "mco",
    submission_date: "2024-02-05",
    payment_date: "2024-02-22",
  },
  // Money Manager Claims
  {
    claim_number: "DEMO-CLM-2024-017",
    service_code: "T2028",
    service_description: "Money Manager - Monthly Service",
    service_date_start: "2024-01-01",
    service_date_end: "2024-01-31",
    units: 1,
    unit_rate: 85.00,
    billed_amount: 85.00,
    paid_amount: 85.00,
    status: "paid",
    mco_name: "Molina Healthcare",
    payer_type: "mco",
    submission_date: "2024-02-01",
    payment_date: "2024-02-15",
  },
  {
    claim_number: "DEMO-CLM-2024-018",
    service_code: "T2028",
    service_description: "Money Manager - Monthly Service",
    service_date_start: "2024-02-01",
    service_date_end: "2024-02-29",
    units: 1,
    unit_rate: 85.00,
    billed_amount: 85.00,
    paid_amount: null,
    status: "submitted",
    mco_name: "Molina Healthcare",
    payer_type: "mco",
    submission_date: "2024-03-01",
    payment_date: null,
  },
  // Adult Day Services Claims
  {
    claim_number: "DEMO-CLM-2024-019",
    service_code: "S5102",
    service_description: "Adult Day - Full Day Program",
    service_date_start: "2024-01-30",
    service_date_end: "2024-01-30",
    units: 1,
    unit_rate: 95.00,
    billed_amount: 95.00,
    paid_amount: 95.00,
    status: "paid",
    mco_name: "Aetna Better Health",
    payer_type: "mco",
    submission_date: "2024-02-03",
    payment_date: "2024-02-20",
  },
  {
    claim_number: "DEMO-CLM-2024-020",
    service_code: "S5101",
    service_description: "Adult Day - Half Day Program",
    service_date_start: "2024-01-31",
    service_date_end: "2024-01-31",
    units: 1,
    unit_rate: 55.00,
    billed_amount: 55.00,
    paid_amount: null,
    status: "pending",
    mco_name: "AmeriHealth Caritas",
    payer_type: "mco",
    submission_date: "2024-02-04",
    payment_date: null,
  },
];

const DEMO_MCO_CONTRACTS = [
  {
    mco_name: "CareSource",
    contract_number: "DEMO-CS-2024-001",
    provider_id: "1234567890",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Relations",
    contact_phone: "(800) 488-0134",
    contact_email: "provider@caresource.com",
    portal_url: "https://www.caresource.com/providers/provider-portal/",
    rates: { T2021: 18.75, T2017: 12.50, T2025: 22.00, T1019: 16.25 },
  },
  {
    mco_name: "Buckeye Health Plan",
    contract_number: "DEMO-BHP-2024-001",
    provider_id: "9876543210",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Services",
    contact_phone: "(866) 246-4358",
    contact_email: "providers@buckeyehealthplan.com",
    portal_url: "https://www.buckeyehealthplan.com/providers/resources/forms-resources.html",
    rates: { T2021: 18.50, T2017: 12.75, T2025: 21.50, T1019: 16.50 },
  },
  {
    mco_name: "Molina Healthcare",
    contract_number: "DEMO-MH-2024-001",
    provider_id: "5555555555",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Network",
    contact_phone: "(855) 322-4079",
    contact_email: "ohproviderrelations@molinahealthcare.com",
    portal_url: "https://molinahealthcare.com/OhioProviders",
    rates: { T2021: 18.25, T2017: 12.25, T2025: 21.00, T1019: 16.00 },
  },
  {
    mco_name: "UnitedHealthcare",
    contract_number: "DEMO-UHC-2024-001",
    provider_id: "1111111111",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Advocate",
    contact_phone: "(877) 842-3210",
    contact_email: "uhccp_providerservices@uhc.com",
    portal_url: "https://www.uhcprovider.com/en/health-plans-by-state/ohio-health-plans/oh-comm-plan-home/oh-cp-claims.html",
    rates: { T2021: 19.00, T2017: 13.00, T2025: 22.50, T1019: 17.00 },
  },
  {
    mco_name: "Aetna Better Health",
    contract_number: "DEMO-ABH-2024-001",
    provider_id: "2222222222",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Relations",
    contact_phone: "(833) 711-0773",
    contact_email: "ohioproviders@aetna.com",
    portal_url: "https://www.aetnabetterhealth.com/ohio/providers/claims",
    rates: { T2021: 18.50, T2017: 12.60, T2025: 21.75, T1019: 16.25 },
  },
  {
    mco_name: "AmeriHealth Caritas",
    contract_number: "DEMO-AHC-2024-001",
    provider_id: "3333333333",
    npi: "1234567890",
    effective_date: "2024-01-01",
    termination_date: "2024-12-31",
    status: "active",
    contact_name: "Provider Services",
    contact_phone: "(833) 644-6001",
    contact_email: "ohioproviderservices@amerihealthcaritasoh.com",
    portal_url: "https://www.amerihealthcaritasoh.com/provider/claims-billing",
    notes: "EDI Payer ID: 35374 - NO PAPER CLAIMS",
    rates: { T2021: 18.60, T2017: 12.45, T2025: 21.50, T1019: 16.40 },
  },
];

const DEMO_REMITTANCES = [
  {
    payer_name: "CareSource",
    remittance_number: "DEMO-REM-2024-001",
    payment_date: "2024-02-05",
    payment_amount: 365.00,
    payment_method: "eft",
    eft_trace_number: "EFT123456789",
    claims_paid: 2,
    claims_denied: 1,
    claims_adjusted: 0,
  },
  {
    payer_name: "Buckeye Health Plan",
    remittance_number: "DEMO-REM-2024-002",
    payment_date: "2024-02-12",
    payment_amount: 482.00,
    payment_method: "eft",
    eft_trace_number: "EFT987654321",
    claims_paid: 3,
    claims_denied: 0,
    claims_adjusted: 0,
  },
  {
    payer_name: "UnitedHealthcare",
    remittance_number: "DEMO-REM-2024-003",
    payment_date: "2024-02-15",
    payment_amount: 363.00,
    payment_method: "eft",
    eft_trace_number: "EFT456789123",
    claims_paid: 2,
    claims_denied: 0,
    claims_adjusted: 1,
  },
  {
    payer_name: "Aetna Better Health",
    remittance_number: "DEMO-REM-2024-004",
    payment_date: "2024-02-18",
    payment_amount: 155.00,
    payment_method: "eft",
    eft_trace_number: "EFT789123456",
    claims_paid: 2,
    claims_denied: 0,
    claims_adjusted: 0,
  },
  {
    payer_name: "AmeriHealth Caritas",
    remittance_number: "DEMO-REM-2024-005",
    payment_date: "2024-02-20",
    payment_amount: 267.00,
    payment_method: "eft",
    eft_trace_number: "EFT321654987",
    claims_paid: 2,
    claims_denied: 0,
    claims_adjusted: 0,
  },
];

export function useBillingDemoData() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoActive, setIsDemoActive] = useState(false);

  const loadDemoData = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to load demo data.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Insert demo claims
      const claimsToInsert = DEMO_CLAIMS.map(claim => ({
        ...claim,
        user_id: user.id,
        claim_number: `demo-${claim.claim_number}`,
      }));

      const { error: claimsError } = await supabase
        .from("billing_claims")
        .insert(claimsToInsert);

      if (claimsError) throw claimsError;

      // Insert demo MCO contracts
      const contractsToInsert = DEMO_MCO_CONTRACTS.map(contract => ({
        ...contract,
        user_id: user.id,
        contract_number: `demo-${contract.contract_number}`,
      }));

      const { error: contractsError } = await supabase
        .from("billing_mco_contracts")
        .insert(contractsToInsert);

      if (contractsError) throw contractsError;

      // Insert demo remittances
      const remittancesToInsert = DEMO_REMITTANCES.map(remittance => ({
        ...remittance,
        user_id: user.id,
        remittance_number: `demo-${remittance.remittance_number}`,
      }));

      const { error: remittancesError } = await supabase
        .from("billing_remittances")
        .insert(remittancesToInsert);

      if (remittancesError) throw remittancesError;

      setIsDemoActive(true);
      toast({
        title: "Demo Data Loaded",
        description: "Sample billing data has been added. Refresh to see the changes.",
      });

      // Reload the page to show demo data
      window.location.reload();
    } catch (error) {
      console.error("Error loading demo data:", error);
      toast({
        title: "Error",
        description: "Failed to load demo data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearDemoData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Delete demo claims (those with demo- prefix)
      const { error: claimsError } = await supabase
        .from("billing_claims")
        .delete()
        .eq("user_id", user.id)
        .like("claim_number", "demo-%");

      if (claimsError) throw claimsError;

      // Delete demo MCO contracts
      const { error: contractsError } = await supabase
        .from("billing_mco_contracts")
        .delete()
        .eq("user_id", user.id)
        .like("contract_number", "demo-%");

      if (contractsError) throw contractsError;

      // Delete demo remittances
      const { error: remittancesError } = await supabase
        .from("billing_remittances")
        .delete()
        .eq("user_id", user.id)
        .like("remittance_number", "demo-%");

      if (remittancesError) throw remittancesError;

      setIsDemoActive(false);
      toast({
        title: "Demo Data Cleared",
        description: "All sample billing data has been removed.",
      });

      // Reload the page to reflect changes
      window.location.reload();
    } catch (error) {
      console.error("Error clearing demo data:", error);
      toast({
        title: "Error",
        description: "Failed to clear demo data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const checkDemoDataExists = async () => {
    if (!user) return false;

    const { data } = await supabase
      .from("billing_claims")
      .select("id")
      .eq("user_id", user.id)
      .like("claim_number", "demo-%")
      .limit(1);

    const exists = data && data.length > 0;
    setIsDemoActive(exists);
    return exists;
  };

  return {
    isLoading,
    isDemoActive,
    loadDemoData,
    clearDemoData,
    checkDemoDataExists,
  };
}
