import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Download,
  FileText,
  Loader2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  PenLine,
  Type as TypeIcon,
  User,
  Mail,
  Calendar,
  Globe,
  Monitor,
  Hash,
  CheckCircle2,
  Fingerprint,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface BAA {
  id: string;
  agency_name: string;
  signer_name: string;
  signer_title: string;
  signer_email: string;
  signed_at: string;
  pdf_path: string | null;
  status: string;
  signature_method: string;
  ip_address: string | null;
  user_agent: string | null;
  template_version: string;
  attestation_accepted: boolean;
}

export function BAAList({ refreshKey }: { refreshKey?: number }) {
  const { user } = useAuth();
  const [items, setItems] = useState<BAA[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("baa_agreements")
        .select(
          "id,agency_name,signer_name,signer_title,signer_email,signed_at,pdf_path,status,signature_method,ip_address,user_agent,template_version,attestation_accepted",
        )
        .eq("user_id", user.id)
        .order("signed_at", { ascending: false });
      if (cancelled) return;
      if (error) toast.error("Failed to load BAAs");
      setItems(data || []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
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
      {items.map((baa) => {
        const isOpen = openId === baa.id;
        return (
          <Card key={baa.id} className="p-3 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-start gap-3 min-w-0">
                <FileText className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{baa.agency_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Signed by {baa.signer_name}, {baa.signer_title} •{" "}
                    {format(new Date(baa.signed_at), "PP p")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-[10px] gap-1">
                  {baa.signature_method === "drawn" ? (
                    <>
                      <PenLine className="h-3 w-3" /> Drawn
                    </>
                  ) : (
                    <>
                      <TypeIcon className="h-3 w-3" /> Typed
                    </>
                  )}
                </Badge>
                <Badge className="bg-green-600 hover:bg-green-600 text-white text-[10px]">
                  {baa.status}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => download(baa)}
                  disabled={!baa.pdf_path}
                >
                  <Download className="h-3.5 w-3.5 mr-1" /> PDF
                </Button>
              </div>
            </div>

            <Collapsible open={isOpen} onOpenChange={(o) => setOpenId(o ? baa.id : null)}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between text-xs h-8 px-2 text-muted-foreground hover:text-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Signature audit trail
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="grid gap-2 sm:grid-cols-2 text-xs">
                    <AuditRow icon={User} label="Signer" value={baa.signer_name} />
                    <AuditRow icon={Fingerprint} label="Title" value={baa.signer_title} />
                    <AuditRow icon={Mail} label="Email" value={baa.signer_email} />
                    <AuditRow
                      icon={Calendar}
                      label="Signed at"
                      value={format(new Date(baa.signed_at), "PPpp")}
                    />
                    <AuditRow
                      icon={baa.signature_method === "drawn" ? PenLine : TypeIcon}
                      label="Method"
                      value={
                        baa.signature_method === "drawn"
                          ? "Drawn (canvas)"
                          : "Typed signature"
                      }
                    />
                    <AuditRow
                      icon={Globe}
                      label="IP address"
                      value={baa.ip_address || "Not captured"}
                      mono
                    />
                    <AuditRow
                      icon={Hash}
                      label="Agreement ID"
                      value={baa.id}
                      mono
                      className="sm:col-span-2"
                    />
                    <AuditRow
                      icon={Hash}
                      label="Template version"
                      value={baa.template_version}
                      mono
                    />
                    <AuditRow
                      icon={CheckCircle2}
                      label="Attestation"
                      value={baa.attestation_accepted ? "Accepted" : "Not accepted"}
                    />
                    {baa.user_agent && (
                      <AuditRow
                        icon={Monitor}
                        label="User agent"
                        value={baa.user_agent}
                        mono
                        className="sm:col-span-2"
                      />
                    )}
                  </div>
                  <p className="mt-3 text-[11px] text-emerald-900/80 leading-relaxed">
                    These details are recorded automatically at the moment of signing
                    and are tamper-evident. Provide this panel to auditors as proof of
                    authentic e-signature execution.
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        );
      })}
    </div>
  );
}

function AuditRow({
  icon: Icon,
  label,
  value,
  mono,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-2 min-w-0 ${className ?? ""}`}>
      <Icon className="h-3.5 w-3.5 text-emerald-700 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-emerald-900/70 font-semibold">
          {label}
        </div>
        <div
          className={`text-foreground break-all ${
            mono ? "font-mono text-[11px]" : "text-xs"
          }`}
        >
          {value}
        </div>
      </div>
    </div>
  );
}
