import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { demoTrainingStaff, demoTrainingCompletions } from "@/lib/demoDataSeeder";
import { toast } from "sonner";
import { differenceInDays, parseISO, addMonths } from "date-fns";

// Training types required for different positions
export interface TrainingType {
  id: string;
  name: string;
  description: string;
  renewalMonths: number;
  isRequired: boolean;
  category: "safety" | "clinical" | "compliance" | "core" | "empathy";
}

export interface PositionRequirement {
  position: string;
  requiredTrainings: string[]; // Training type IDs
}

// Default DODD training requirements
export const defaultTrainingTypes: TrainingType[] = [
  { id: "cpr-first-aid", name: "CPR/First Aid", description: "Basic life support and first aid certification", renewalMonths: 24, isRequired: true, category: "safety" },
  { id: "medication-admin", name: "Medication Administration", description: "DODD medication administration certification", renewalMonths: 12, isRequired: true, category: "clinical" },
  { id: "dodd-core", name: "DODD Core Training", description: "Required core competency training for all DSPs", renewalMonths: 12, isRequired: true, category: "core" },
  { id: "rights-dignity", name: "Rights & Dignity", description: "Individual rights and dignity training", renewalMonths: 12, isRequired: true, category: "compliance" },
  { id: "positive-behavior", name: "Positive Behavior Support", description: "Behavior support and intervention strategies", renewalMonths: 12, isRequired: true, category: "clinical" },
  { id: "driver-safety", name: "Driver Safety", description: "Safe driving and transportation procedures", renewalMonths: 24, isRequired: false, category: "safety" },
  { id: "background-check", name: "Background Check (BCI/FBI)", description: "Criminal background verification", renewalMonths: 60, isRequired: true, category: "compliance" },
  { id: "empathy-initiative", name: "Empathy Initiative", description: "DODD Empathy Initiative training", renewalMonths: 12, isRequired: false, category: "empathy" },
  { id: "abuse-neglect", name: "Abuse & Neglect Prevention", description: "Recognition and prevention of abuse and neglect", renewalMonths: 12, isRequired: true, category: "compliance" },
  { id: "hipaa", name: "HIPAA Privacy", description: "Health information privacy training", renewalMonths: 12, isRequired: true, category: "compliance" },
];

// Default position requirements
export const defaultPositionRequirements: PositionRequirement[] = [
  { position: "DSP", requiredTrainings: ["cpr-first-aid", "medication-admin", "dodd-core", "rights-dignity", "positive-behavior", "background-check", "abuse-neglect", "hipaa"] },
  { position: "Supervisor", requiredTrainings: ["cpr-first-aid", "medication-admin", "dodd-core", "rights-dignity", "positive-behavior", "background-check", "abuse-neglect", "hipaa", "empathy-initiative"] },
  { position: "Administrator", requiredTrainings: ["dodd-core", "rights-dignity", "background-check", "abuse-neglect", "hipaa", "empathy-initiative"] },
  { position: "Driver", requiredTrainings: ["cpr-first-aid", "driver-safety", "background-check", "abuse-neglect", "hipaa"] },
  { position: "Nurse", requiredTrainings: ["cpr-first-aid", "medication-admin", "rights-dignity", "background-check", "abuse-neglect", "hipaa"] },
  { position: "Job Coach", requiredTrainings: ["cpr-first-aid", "dodd-core", "rights-dignity", "positive-behavior", "background-check", "abuse-neglect", "hipaa", "driver-safety"] },
];

export interface StaffTrainingStatus {
  staffId: string;
  staffName: string;
  position: string;
  trainingId: string;
  trainingName: string;
  status: "current" | "expiring" | "expired" | "missing";
  completionDate?: string;
  expirationDate?: string;
  daysUntilExpiration?: number;
}

export interface ComplianceGap {
  staffId: string;
  staffName: string;
  position: string;
  missingTrainings: string[];
  expiredTrainings: string[];
  expiringTrainings: string[];
  compliancePercentage: number;
  riskLevel: "low" | "medium" | "high" | "critical";
}

export interface TrainingMatrixData {
  staffMembers: Array<{
    id: string;
    name: string;
    position: string;
  }>;
  trainingTypes: TrainingType[];
  matrix: Record<string, Record<string, StaffTrainingStatus>>;
  gaps: ComplianceGap[];
  overallCompliance: number;
  totalStaff: number;
  fullyCompliant: number;
  needsAttention: number;
  criticalGaps: number;
}

export function useTrainingRequirements() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [staffMembers, setStaffMembers] = useState<Array<{ id: string; first_name: string; last_name: string; position: string | null }>>([]);
  const [completions, setCompletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [trainingTypes] = useState<TrainingType[]>(defaultTrainingTypes);
  const [positionRequirements] = useState<PositionRequirement[]>(defaultPositionRequirements);

  // Fetch staff and completions
  const fetchData = useCallback(async () => {
    // If in demo mode, use demo data
    if (isDemoMode) {
      setStaffMembers(demoTrainingStaff);
      setCompletions(demoTrainingCompletions);
      setLoading(false);
      return;
    }

    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [staffResult, completionsResult] = await Promise.all([
        supabase
          .from("staff_members")
          .select("id, first_name, last_name, position")
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("first_name"),
        supabase
          .from("staff_training_completions")
          .select("*")
          .eq("user_id", user.id),
      ]);

      if (staffResult.error) throw staffResult.error;
      if (completionsResult.error) throw completionsResult.error;

      setStaffMembers(staffResult.data || []);
      setCompletions(completionsResult.data || []);
    } catch (error) {
      console.error("Error fetching training data:", error);
      toast.error("Failed to load training data");
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build the training matrix
  const matrixData = useMemo((): TrainingMatrixData => {
    const matrix: Record<string, Record<string, StaffTrainingStatus>> = {};
    const gaps: ComplianceGap[] = [];
    
    const staffList = staffMembers.map(s => ({
      id: s.id,
      name: `${s.first_name} ${s.last_name}`,
      position: s.position || "DSP",
    }));

    let fullyCompliant = 0;
    let needsAttention = 0;
    let criticalGaps = 0;

    staffList.forEach(staff => {
      matrix[staff.id] = {};
      
      // Get required trainings for this position
      const posReq = positionRequirements.find(p => p.position === staff.position) || positionRequirements[0];
      const requiredIds = posReq.requiredTrainings;

      const staffCompletions = completions.filter(c => c.staff_id === staff.id);
      
      let missing: string[] = [];
      let expired: string[] = [];
      let expiring: string[] = [];
      let currentCount = 0;

      requiredIds.forEach(trainingId => {
        const training = trainingTypes.find(t => t.id === trainingId);
        if (!training) return;

        // Find completion for this training - match by name since we store training_name
        const completion = staffCompletions.find(c => 
          c.training_name?.toLowerCase().includes(training.name.toLowerCase().split("/")[0]) ||
          c.training_name?.toLowerCase() === training.name.toLowerCase()
        );

        let status: StaffTrainingStatus["status"] = "missing";
        let daysUntil: number | undefined;

        if (completion) {
          if (completion.expiration_date) {
            const expDate = parseISO(completion.expiration_date);
            daysUntil = differenceInDays(expDate, new Date());
            
            if (daysUntil < 0) {
              status = "expired";
              expired.push(training.name);
            } else if (daysUntil <= 30) {
              status = "expiring";
              expiring.push(training.name);
            } else {
              status = "current";
              currentCount++;
            }
          } else {
            // No expiration date - assume current if recently completed
            status = "current";
            currentCount++;
          }
        } else {
          missing.push(training.name);
        }

        matrix[staff.id][trainingId] = {
          staffId: staff.id,
          staffName: staff.name,
          position: staff.position,
          trainingId,
          trainingName: training.name,
          status,
          completionDate: completion?.completion_date,
          expirationDate: completion?.expiration_date,
          daysUntilExpiration: daysUntil,
        };
      });

      const totalRequired = requiredIds.length;
      const compliantCount = currentCount;
      const compliancePercentage = totalRequired > 0 ? Math.round((compliantCount / totalRequired) * 100) : 100;

      let riskLevel: ComplianceGap["riskLevel"] = "low";
      if (expired.length > 0 || missing.length > 2) {
        riskLevel = "critical";
        criticalGaps++;
      } else if (missing.length > 0 || expiring.length > 1) {
        riskLevel = "high";
        needsAttention++;
      } else if (expiring.length > 0) {
        riskLevel = "medium";
        needsAttention++;
      } else {
        fullyCompliant++;
      }

      gaps.push({
        staffId: staff.id,
        staffName: staff.name,
        position: staff.position,
        missingTrainings: missing,
        expiredTrainings: expired,
        expiringTrainings: expiring,
        compliancePercentage,
        riskLevel,
      });
    });

    const overallCompliance = staffList.length > 0
      ? Math.round(gaps.reduce((sum, g) => sum + g.compliancePercentage, 0) / staffList.length)
      : 100;

    return {
      staffMembers: staffList,
      trainingTypes,
      matrix,
      gaps: gaps.sort((a, b) => a.compliancePercentage - b.compliancePercentage),
      overallCompliance,
      totalStaff: staffList.length,
      fullyCompliant,
      needsAttention,
      criticalGaps,
    };
  }, [staffMembers, completions, trainingTypes, positionRequirements]);

  // Get compliance gaps sorted by risk
  const getHighRiskGaps = useCallback(() => {
    return matrixData.gaps.filter(g => g.riskLevel === "critical" || g.riskLevel === "high");
  }, [matrixData]);

  // Get training requirements for a specific position
  const getPositionRequirements = useCallback((position: string) => {
    const req = positionRequirements.find(p => p.position === position) || positionRequirements[0];
    return req.requiredTrainings.map(id => trainingTypes.find(t => t.id === id)).filter(Boolean) as TrainingType[];
  }, [positionRequirements, trainingTypes]);

  return {
    loading,
    matrixData,
    trainingTypes,
    positionRequirements,
    getHighRiskGaps,
    getPositionRequirements,
    refreshData: fetchData,
  };
}
