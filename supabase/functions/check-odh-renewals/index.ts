// Daily cron: scan odh_licenses across all users; insert dedup'd renewal notifications.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: licenses, error: licErr } = await supabase
      .from("odh_licenses")
      .select("id, user_id, business_name, license_type, license_number, expiration_date")
      .not("expiration_date", "is", null);
    if (licErr) throw licErr;

    const { data: existing, error: nErr } = await supabase
      .from("agency_notifications")
      .select("event_type, source_id, recipient_user_id")
      .in("event_type", ["odh_renewal_90", "odh_renewal_30", "odh_expired"])
      .eq("source_table", "odh_licenses");
    if (nErr) throw nErr;

    const seen = new Set((existing || []).map(n => `${n.recipient_user_id}:${n.event_type}:${n.source_id}`));
    const today = Date.now();
    const toInsert: any[] = [];

    for (const lic of licenses || []) {
      const days = Math.ceil((new Date(lic.expiration_date).getTime() - today) / 86400000);
      let event_type: string | null = null;
      let title = "";
      if (days < 0) { event_type = "odh_expired"; title = `ODH license EXPIRED: ${lic.business_name}`; }
      else if (days <= 30) { event_type = "odh_renewal_30"; title = `ODH license expires in ${days} days: ${lic.business_name}`; }
      else if (days <= 90) { event_type = "odh_renewal_90"; title = `ODH renewal due in ${days} days: ${lic.business_name}`; }
      if (!event_type) continue;
      const key = `${lic.user_id}:${event_type}:${lic.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      toInsert.push({
        recipient_user_id: lic.user_id,
        event_type,
        title,
        body: `${lic.license_type}${lic.license_number ? ` • ${lic.license_number}` : ""} • Expires ${lic.expiration_date}`,
        link_url: "/odh-licensure",
        source_table: "odh_licenses",
        source_id: lic.id,
      });
    }

    if (toInsert.length > 0) {
      const { error: insErr } = await supabase.from("agency_notifications").insert(toInsert);
      if (insErr) throw insErr;
    }

    return new Response(
      JSON.stringify({ scanned: licenses?.length || 0, inserted: toInsert.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500
    });
  }
});
