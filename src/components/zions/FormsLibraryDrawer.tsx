import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Library, FileText, Trash2, ChevronLeft } from "lucide-react";
import { listTemplates, deleteTemplate, type FormTemplate } from "@/lib/zions/formTemplates";
import { DynamicFormRenderer } from "./DynamicFormRenderer";
import { toast } from "sonner";

export function FormsLibraryDrawer() {
  const [open, setOpen] = useState(false);
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [active, setActive] = useState<FormTemplate | null>(null);

  const refresh = () => setTemplates(listTemplates());
  useEffect(() => { if (open) refresh(); }, [open]);

  const remove = (id: string, name: string) => {
    if (!confirm(`Delete template "${name}"?`)) return;
    deleteTemplate(id);
    toast.success("Template deleted.");
    refresh();
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { setOpen(v); if (!v) setActive(null); }}>
      <SheetTrigger asChild>
        <Button size="sm" className="gap-2 bg-amber-500 hover:bg-amber-600 text-white border border-amber-600 shadow-sm">
          <Library className="h-4 w-4" /> Forms Library
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        {active ? (
          <>
            <SheetHeader>
              <Button variant="ghost" size="sm" className="w-fit gap-1 -ml-2" onClick={() => setActive(null)}>
                <ChevronLeft className="h-4 w-4" /> Back to library
              </Button>
              <SheetTitle>{active.name}</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <DynamicFormRenderer template={active} onSaved={() => setActive(null)} />
            </div>
          </>
        ) : (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Library className="h-5 w-5 text-amber-500" /> Forms Library
              </SheetTitle>
              <SheetDescription>
                Paper forms you've converted into fillable templates. Saved on this device.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4 space-y-2">
              {templates.length === 0 ? (
                <div className="rounded-lg border border-dashed bg-slate-50 p-6 text-center">
                  <Library className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-600">No templates yet.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Scan or upload a paper form, then choose <strong>"Yes, convert it"</strong> when prompted.
                  </p>
                </div>
              ) : (
                templates.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-lg border bg-white p-3 hover:bg-slate-50">
                    <div className="rounded-md bg-amber-100 text-amber-700 p-2"><FileText className="h-4 w-4" /></div>
                    <button
                      className="flex-1 text-left"
                      onClick={() => setActive(t)}
                    >
                      <div className="font-medium text-sm text-slate-900">{t.name}</div>
                      <div className="text-xs text-slate-500">
                        {t.fields.length} field{t.fields.length === 1 ? "" : "s"} · {new Date(t.created_at).toLocaleDateString()}
                      </div>
                    </button>
                    <Button variant="ghost" size="icon" onClick={() => remove(t.id, t.name)}>
                      <Trash2 className="h-4 w-4 text-slate-400 hover:text-rose-500" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
