import { useEffect, useRef, useState, type ElementType } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useEditMode } from "./EditModeContext";
import { useSiteContent, useSaveContent } from "@/hooks/useSiteContent";

interface EditableTextProps {
  /** Fully-qualified content key, e.g. "home.hero.headline" */
  contentKey: string;
  /** The original hardcoded copy — used whenever nothing is saved. */
  children: string;
  as?: ElementType;
  className?: string;
  multiline?: boolean;
}

/**
 * Renders saved copy with the hardcoded copy as fallback.
 * In admin edit mode the element becomes click-and-type editable:
 * saves on blur, reverts on Escape.
 */
export function EditableText({
  contentKey,
  children,
  as: Tag = "span",
  className,
  multiline = false,
}: EditableTextProps) {
  const { editing } = useEditMode();
  const { get } = useSiteContent();
  const save = useSaveContent();
  const ref = useRef<HTMLElement>(null);
  const [escaped, setEscaped] = useState(false);

  const value = get(contentKey, children);

  // Keep DOM text in sync when not focused (edit mode swaps contentEditable on)
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value, editing]);

  if (!editing) {
    return <Tag className={className}>{value}</Tag>;
  }

  const commit = async (el: HTMLElement) => {
    if (escaped) {
      setEscaped(false);
      el.textContent = value;
      return;
    }
    const next = (el.textContent ?? "").trim();
    if (!next || next === value) {
      el.textContent = value;
      return;
    }
    try {
      await save.mutateAsync({ key: contentKey, value: next, kind: multiline ? "longtext" : "text" });
      toast.success("Content saved");
    } catch (err) {
      el.textContent = value;
      toast.error(err instanceof Error ? err.message : "Could not save content");
    }
  };

  return (
    <Tag
      ref={ref as never}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      title={contentKey}
      data-content-key={contentKey}
      className={cn(
        className,
        "outline-none rounded-sm ring-1 ring-dashed ring-primary/50 hover:ring-primary focus:ring-2 focus:ring-primary transition-shadow cursor-text"
      )}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setEscaped(true);
          e.currentTarget.textContent = value;
          e.currentTarget.blur();
        }
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => void commit(e.currentTarget)}
    >
      {value}
    </Tag>
  );
}
