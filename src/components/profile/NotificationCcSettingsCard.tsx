import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Loader2, Mail, Save, Building2, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Row {
  id?: string;
  owner_email: string;
  designee_email: string;
  cc_self: boolean;
}

const empty: Row = { owner_email: "", designee_email: "", cc_self: false };

export function NotificationCcSettingsCard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ownedTeamId, setOwnedTeamId] = useState<string | null>(null);
  const [userRow, setUserRow] = useState<Row>(empty);
  const [teamRow, setTeamRow] = useState<Row>(empty);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        // Personal setting
        const { data: u } = await supabase
          .from("agency_notification_settings")
          .select("id, owner_email, designee_email, cc_self")
          .eq("scope", "user")
          .eq("user_id", user.id)
          .maybeSingle();
        if (u) setUserRow({ id: u.id, owner_email: u.owner_email ?? "", designee_email: u.designee_email ?? "", cc_self: !!u.cc_self });

        // Team owned by current user (first one)
        const { data: t } = await supabase
          .from("teams")
          .select("id")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        if (t?.id) {
          setOwnedTeamId(t.id);
          const { data: ts } = await supabase
            .from("agency_notification_settings")
            .select("id, owner_email, designee_email, cc_self")
            .eq("scope", "team")
            .eq("team_id", t.id)
            .maybeSingle();
          if (ts) setTeamRow({ id: ts.id, owner_email: ts.owner_email ?? "", designee_email: ts.designee_email ?? "", cc_self: !!ts.cc_self });
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const saveUser = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const payload = {
        scope: "user" as const,
        user_id: user.id,
        owner_email: userRow.owner_email.trim() || null,
        designee_email: userRow.designee_email.trim() || null,
        cc_self: userRow.cc_self,
      };
      const { error } = userRow.id
        ? await supabase.from("agency_notification_settings").update(payload).eq("id", userRow.id)
        : await supabase.from("agency_notification_settings").insert(payload);
      if (error) throw error;
      toast.success("Personal CC saved");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const saveTeam = async () => {
    if (!user || !ownedTeamId) return;
    setSaving(true);
    try {
      const payload = {
        scope: "team" as const,
        team_id: ownedTeamId,
        owner_email: teamRow.owner_email.trim() || null,
        designee_email: teamRow.designee_email.trim() || null,
        cc_self: teamRow.cc_self,
      };
      const { error } = teamRow.id
        ? await supabase.from("agency_notification_settings").update(payload).eq("id", teamRow.id)
        : await supabase.from("agency_notification_settings").insert(payload);
      if (error) throw error;
      toast.success("Agency CC saved");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-10 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" /> Auto-CC on Form Submissions
        </CardTitle>
        <CardDescription>
          When an employee submits an Operations form, copies of the supervisor email are
          automatically sent to the addresses below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Personal */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <UserIcon className="h-4 w-4" /> My personal CC
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Owner email</Label>
              <Input
                type="email"
                placeholder="you@agency.com"
                value={userRow.owner_email}
                onChange={(e) => setUserRow((p) => ({ ...p, owner_email: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs">Designee email (optional)</Label>
              <Input
                type="email"
                placeholder="qa-lead@agency.com"
                value={userRow.designee_email}
                onChange={(e) => setUserRow((p) => ({ ...p, designee_email: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={userRow.cc_self}
              onCheckedChange={(v) => setUserRow((p) => ({ ...p, cc_self: !!v }))}
            />
            <Label className="text-xs">Also CC me (the submitter)</Label>
          </div>
          <Button size="sm" onClick={saveUser} disabled={saving}>
            <Save className="h-4 w-4 mr-1" /> Save personal CC
          </Button>
        </section>

        {ownedTeamId && (
          <>
            <Separator />
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Building2 className="h-4 w-4" /> Agency-wide default (you are team owner)
              </div>
              <p className="text-[11px] text-muted-foreground">
                Applies to every member of your team. Personal CC settings above are added on top.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Owner email</Label>
                  <Input
                    type="email"
                    placeholder="owner@agency.com"
                    value={teamRow.owner_email}
                    onChange={(e) => setTeamRow((p) => ({ ...p, owner_email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Designee email (optional)</Label>
                  <Input
                    type="email"
                    placeholder="compliance@agency.com"
                    value={teamRow.designee_email}
                    onChange={(e) => setTeamRow((p) => ({ ...p, designee_email: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={teamRow.cc_self}
                  onCheckedChange={(v) => setTeamRow((p) => ({ ...p, cc_self: !!v }))}
                />
                <Label className="text-xs">Also CC the submitter on every team email</Label>
              </div>
              <Button size="sm" onClick={saveTeam} disabled={saving}>
                <Save className="h-4 w-4 mr-1" /> Save agency CC
              </Button>
            </section>
          </>
        )}
      </CardContent>
    </Card>
  );
}
