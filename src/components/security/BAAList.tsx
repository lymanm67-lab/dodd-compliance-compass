import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface BAA {
  id: string;
  agency_name: string;
  signer_name: string;
  signer_title: string;
  signed_at: string;
  pdf_path: string | null;
  status: string;
  signature_method: string;
}

export function BAAList({ refreshKey }: { refreshKey?: number }) {
  const { user } = useAuth();
  const [items, setItems] = useState<BAA[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("baa_agreements")
        .select("id,agency_name,signer_name,signer_title,signed_at,pdf_path,status,signature_method")
        .eq("user_id", user.id)
        .order("signed_at", { ascending: false });
      if (cancelled) return;
      if (error) toast.error("Failed to load BAAs");
      setItems(data || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user, refreshKey]);

  const download = async (baa: BAA) => {
    if (!baa.pdf_path) return;
    const { data, error } = await supabase.storage
      .from("baa-agreements")
      .createSignedUrl(baa.pdf_path, 60);
    if (error || !data) {
      toast.error("Could not generate download link");
      return;
    }
    window.open(data.signedUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your BAAs…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        No signed BAAs yet. Click <strong>Sign BAA Now</strong> above to create one.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((baa) => (
        <Card key={baa.id} className="p-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3 min-w-0">
            <FileText className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{baa.agency_name}</p>
              <p className="text-xs text-muted-foreground">
                Signed by {baa.signer_name}, {baa.signer_title} • {format(new Date(baa.signed_at), "PP p")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px]">
              {baa.signature_method === "drawn" ? "Drawn" : "Typed"}
            </Badge>
            <Badge className="bg-green-600 hover:bg-green-600 text-white text-[10px]">{baa.status}</Badge>
            <Button size="sm" variant="outline" onClick={() => download(baa)} disabled={!baa.pdf_path}>
              <Download className="h-3.5 w-3.5 mr-1" /> PDF
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
