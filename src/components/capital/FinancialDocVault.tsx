import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Lock, Upload, FileText, Trash2, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";

const CATEGORIES = [
  { value: "credit_report", label: "Credit Report" },
  { value: "dispute_document", label: "Dispute Document" },
  { value: "financial_statement", label: "Financial Statement" },
  { value: "funding_application", label: "Funding Application" },
  { value: "formation_document", label: "Agency Formation Document" },
  { value: "general", label: "General" },
];

export function FinancialDocVault() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("general");
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: docs = [], isLoading } = useQuery({
    queryKey: ["financial-docs", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("financial_documents")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    setUploading(true);
    try {
      const path = `${user.id}/financial-vault/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage
        .from("documents")
        .upload(path, file);
      if (storageError) throw storageError;

      const { error: insertError } = await supabase
        .from("financial_documents")
        .insert({
          user_id: user.id,
          title: title || file.name,
          category,
          file_name: file.name,
          file_path: path,
          file_size: file.size,
          encrypted: true,
        });
      if (insertError) throw insertError;

      toast.success("Document securely uploaded");
      setTitle("");
      queryClient.invalidateQueries({ queryKey: ["financial-docs"] });
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const deleteDoc = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("financial_documents").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Document removed");
      queryClient.invalidateQueries({ queryKey: ["financial-docs"] });
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Shield className="h-4 w-4 text-green-400" />
            Security Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 text-xs">
            <Badge variant="outline" className="text-green-400"><Lock className="h-3 w-3 mr-1" />Encrypted Storage</Badge>
            <Badge variant="outline" className="text-blue-400">Role-Based Access</Badge>
            <Badge variant="outline" className="text-violet-400">Audit Trail</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Upload className="h-4 w-4 text-emerald-400" />
            Upload Document
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Document Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional title" />
            </div>
            <div>
              <Label className="text-xs">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">File</Label>
              <Input type="file" onChange={handleUpload} disabled={uploading} />
            </div>
          </div>
        </CardContent>
      </Card>

      {docs.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Stored Documents ({docs.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {docs.map((doc: any) => (
                  <TableRow key={doc.id}>
                    <TableCell className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      {doc.title}
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs capitalize">{doc.category?.replace("_", " ")}</Badge></TableCell>
                    <TableCell className="text-xs">{doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : "—"}</TableCell>
                    <TableCell className="text-xs">{format(new Date(doc.created_at), "MMM d, yyyy")}</TableCell>
                    <TableCell>{doc.encrypted && <Lock className="h-3 w-3 text-green-400" />}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" className="h-7 text-red-400" onClick={() => deleteDoc.mutate(doc.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Lock className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No documents stored. Upload financial documents to your secure vault.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
