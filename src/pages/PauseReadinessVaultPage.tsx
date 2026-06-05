import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { FolderLock, Upload, Loader2, FileText, Trash2, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { VAULT_CATEGORIES } from "@/config/pauseWebinar";

interface VaultFile {
  id: string;
  category: string;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  uploaded_at: string;
}

export default function PauseReadinessVaultPage() {
  const { user, loading: authLoading } = useAuth();
  const [files, setFiles] = useState<VaultFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<string>(VAULT_CATEGORIES[0]);

  const load = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("compliance_vault_files")
      .select("*")
      .eq("user_id", user.id)
      .order("uploaded_at", { ascending: false });
    if (error) toast.error("Could not load files");
    else setFiles((data as VaultFile[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { if (user) load(); }, [user]);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Max file size is 25 MB");
      return;
    }
    setUploading(true);
    const path = `${user.id}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage
      .from("compliance-vault")
      .upload(path, file, { contentType: file.type });
    if (upErr) {
      setUploading(false);
      toast.error(upErr.message);
      return;
    }
    const { error: insErr } = await supabase.from("compliance_vault_files").insert({
      user_id: user.id,
      category,
      file_name: file.name,
      file_path: path,
      mime_type: file.type,
      size_bytes: file.size,
    });
    setUploading(false);
    e.target.value = "";
    if (insErr) toast.error(insErr.message);
    else {
      toast.success("Uploaded");
      load();
    }
  };

  const download = async (f: VaultFile) => {
    const { data, error } = await supabase.storage
      .from("compliance-vault")
      .createSignedUrl(f.file_path, 60);
    if (error || !data) { toast.error("Could not generate link"); return; }
    window.open(data.signedUrl, "_blank");
  };

  const remove = async (f: VaultFile) => {
    if (!confirm(`Delete "${f.file_name}"?`)) return;
    await supabase.storage.from("compliance-vault").remove([f.file_path]);
    const { error } = await supabase.from("compliance_vault_files").delete().eq("id", f.id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); load(); }
  };

  if (authLoading) return <div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (!user) return (
    <div className="max-w-md mx-auto py-20 px-4 text-center">
      <h1 className="text-2xl font-bold mb-2">Sign in to access your vault</h1>
      <Button asChild><Link to="/auth?redirect=/pause-readiness/vault">Sign In</Link></Button>
    </div>
  );

  const byCategory = VAULT_CATEGORIES.map((cat) => ({
    cat,
    items: files.filter((f) => f.category === cat),
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Helmet><title>Compliance File Organizer | FocusOS</title></Helmet>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-12 w-12 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
          <FolderLock className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Compliance File Organizer</h1>
          <p className="text-muted-foreground">Securely store and categorize your provider documents.</p>
        </div>
      </div>

      <Card className="mb-8">
        <CardContent className="p-5">
          <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VAULT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block mb-1.5">Upload (max 25MB)</Label>
              <label className="inline-flex">
                <Input type="file" onChange={onUpload} disabled={uploading} />
              </label>
            </div>
          </div>
          {uploading && (
            <div className="mt-3 text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-10"><Loader2 className="h-5 w-5 animate-spin inline" /></div>
      ) : (
        <div className="space-y-5">
          {byCategory.map(({ cat, items }) => (
            <Card key={cat}>
              <CardContent className="p-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold">{cat}</h3>
                  <span className="text-xs text-muted-foreground">{items.length} file{items.length === 1 ? "" : "s"}</span>
                </div>
                {items.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No files yet</p>
                ) : (
                  <div className="space-y-2">
                    {items.map((f) => (
                      <div key={f.id} className="flex items-center gap-3 p-2 rounded border bg-muted/30">
                        <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{f.file_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {f.size_bytes ? `${(f.size_bytes / 1024).toFixed(0)} KB` : ""} · {new Date(f.uploaded_at).toLocaleDateString()}
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => download(f)}><Download className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(f)}><Trash2 className="h-4 w-4 text-rose-600" /></Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
