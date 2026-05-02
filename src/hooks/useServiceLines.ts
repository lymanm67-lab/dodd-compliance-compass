import { useCallback, useEffect, useState } from "react";
import { DODD_SERVICES, type DoddService } from "@/config/doddServices";

const STORAGE_KEY = "focusos:service_lines";

export interface ServiceLine extends DoddService {
  custom?: boolean;
}

interface Persisted {
  enabledCodes: string[];
  custom: ServiceLine[];
}

const load = (): Persisted => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { enabledCodes: [], custom: [] };
    return JSON.parse(raw);
  } catch {
    return { enabledCodes: [], custom: [] };
  }
};

const save = (data: Persisted) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("focusos:service_lines_updated"));
  } catch {
    /* noop */
  }
};

export function useServiceLines() {
  const [state, setState] = useState<Persisted>(load);

  useEffect(() => {
    const handler = () => setState(load());
    window.addEventListener("focusos:service_lines_updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("focusos:service_lines_updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const allServices: ServiceLine[] = [
    ...DODD_SERVICES,
    ...state.custom.map((c) => ({ ...c, custom: true })),
  ];

  const enabledServices = allServices.filter((s) =>
    state.enabledCodes.includes(s.code),
  );

  const toggle = useCallback((code: string) => {
    setState((prev) => {
      const has = prev.enabledCodes.includes(code);
      const next = {
        ...prev,
        enabledCodes: has
          ? prev.enabledCodes.filter((c) => c !== code)
          : [...prev.enabledCodes, code],
      };
      save(next);
      return next;
    });
  }, []);

  const addCustom = useCallback((service: Omit<ServiceLine, "custom">) => {
    setState((prev) => {
      const next: Persisted = {
        custom: [...prev.custom, { ...service, custom: true }],
        enabledCodes: [...prev.enabledCodes, service.code],
      };
      save(next);
      return next;
    });
  }, []);

  const removeCustom = useCallback((code: string) => {
    setState((prev) => {
      const next: Persisted = {
        custom: prev.custom.filter((c) => c.code !== code),
        enabledCodes: prev.enabledCodes.filter((c) => c !== code),
      };
      save(next);
      return next;
    });
  }, []);

  return { allServices, enabledServices, toggle, addCustom, removeCustom };
}
