import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

interface EditModeContextValue {
  /** True only for signed-in admins. */
  canEdit: boolean;
  /** True when the admin has actively turned editing on. */
  editing: boolean;
  setEditing: (v: boolean) => void;
  toggleEditing: () => void;
}

const EditModeContext = createContext<EditModeContextValue>({
  canEdit: false,
  editing: false,
  setEditing: () => {},
  toggleEditing: () => {},
});

export function EditModeProvider({ children }: { children: ReactNode }) {
  const { isAdmin, loading } = useAuth();
  const [editing, setEditing] = useState(false);

  const canEdit = !loading && isAdmin;

  const value = useMemo<EditModeContextValue>(
    () => ({
      canEdit,
      editing: canEdit && editing,
      setEditing: (v: boolean) => setEditing(canEdit ? v : false),
      toggleEditing: () => setEditing((prev) => (canEdit ? !prev : false)),
    }),
    [canEdit, editing]
  );

  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

export function useEditMode() {
  return useContext(EditModeContext);
}
