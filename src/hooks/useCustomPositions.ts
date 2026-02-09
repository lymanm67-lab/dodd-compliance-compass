import { useState, useCallback } from "react";
import type { PositionTemplate } from "@/data/positionTemplateData";
import type { ServiceProviderTypeId } from "@/constants/providerTypes";
import { toast } from "sonner";

const STORAGE_KEY = "focusos-custom-positions";

type CustomPositionsMap = Partial<Record<ServiceProviderTypeId, PositionTemplate[]>>;

function loadCustomPositions(): CustomPositionsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCustomPositions(data: CustomPositionsMap) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useCustomPositions() {
  const [customPositions, setCustomPositions] = useState<CustomPositionsMap>(loadCustomPositions);

  const getCustomForProvider = useCallback(
    (provider: ServiceProviderTypeId): PositionTemplate[] => customPositions[provider] || [],
    [customPositions]
  );

  const addPosition = useCallback((provider: ServiceProviderTypeId, template: PositionTemplate) => {
    setCustomPositions(prev => {
      const updated = { ...prev, [provider]: [...(prev[provider] || []), template] };
      saveCustomPositions(updated);
      return updated;
    });
    toast.success(`"${template.title}" added`);
  }, []);

  const updatePosition = useCallback((provider: ServiceProviderTypeId, template: PositionTemplate) => {
    setCustomPositions(prev => {
      const list = (prev[provider] || []).map(t => t.id === template.id ? template : t);
      const updated = { ...prev, [provider]: list };
      saveCustomPositions(updated);
      return updated;
    });
    toast.success(`"${template.title}" updated`);
  }, []);

  const deletePosition = useCallback((provider: ServiceProviderTypeId, templateId: string) => {
    setCustomPositions(prev => {
      const list = (prev[provider] || []).filter(t => t.id !== templateId);
      const updated = { ...prev, [provider]: list };
      saveCustomPositions(updated);
      return updated;
    });
    toast.success("Position deleted");
  }, []);

  const isCustom = useCallback((templateId: string) => templateId.startsWith("custom-"), []);

  return { getCustomForProvider, addPosition, updatePosition, deletePosition, isCustom };
}
