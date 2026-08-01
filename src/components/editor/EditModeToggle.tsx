import { Link } from "react-router-dom";
import { Pencil, Check, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditMode } from "./EditModeContext";

/**
 * Floating admin-only "Edit page" control, bottom-left,
 * next to a gear link to the full content editor.
 */
export function EditModeToggle() {
  const { canEdit, editing, toggleEditing } = useEditMode();

  if (!canEdit) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[60] flex items-center gap-2 print:hidden">
      <Button
        size="sm"
        variant={editing ? "default" : "secondary"}
        onClick={toggleEditing}
        className="shadow-lg gap-2"
      >
        {editing ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
        {editing ? "Done editing" : "Edit page"}
      </Button>
      <Button asChild size="icon" variant="secondary" className="shadow-lg" title="Open content editor">
        <Link to="/admin/content-editor" aria-label="Open content editor">
          <Settings className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
