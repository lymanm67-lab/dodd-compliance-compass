import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FICA_RATE = 0.0765; // employee SS + Medicare default

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) throw new Error("Not authenticated");
    const userId = userData.user.id;

    const body = await req.json();
    const { period_start, period_end, dry_run = false, deduction_rate = FICA_RATE } = body;

    if (!period_start || !period_end) throw new Error("period_start and period_end required");
    if (typeof deduction_rate !== "number" || deduction_rate < 0 || deduction_rate > 0.5) {
      throw new Error("deduction_rate must be 0–0.5");
    }

    // Fetch all approved timesheet entries for this period scoped to owner
    const { data: entries, error: entriesErr } = await supabase
      .from("employee_timesheet_entries")
      .select("employee_user_id, work_date, hours, hourly_rate_snapshot")
      .eq("user_id", userId)
      .eq("status", "approved")
      .gte("work_date", period_start)
      .lte("work_date", period_end);
    if (entriesErr) throw entriesErr;

    if (!entries || entries.length === 0) {
      return new Response(
        JSON.stringify({ error: "No approved timesheet entries in this period" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch caregiver rates as fallback when snapshot is null
    const employeeIds = Array.from(new Set(entries.map((e: any) => e.employee_user_id)));
    const { data: caregivers } = await supabase
      .from("evv_caregivers")
      .select("id, hourly_rate, first_name, last_name")
      .eq("user_id", userId)
      .in("id", employeeIds);
    const rateMap = new Map<string, number>();
    const nameMap = new Map<string, string>();
    (caregivers || []).forEach((c: any) => {
      rateMap.set(c.id, Number(c.hourly_rate ?? 0));
      nameMap.set(c.id, `${c.first_name} ${c.last_name}`);
    });

    // Aggregate hours by employee + week-bucket for OT calc
    const byEmployee = new Map<string, {
      total: number;
      weekBuckets: Map<string, number>;
      rate: number;
    }>();

    for (const e of entries as any[]) {
      const empId = e.employee_user_id;
      const rate = Number(e.hourly_rate_snapshot ?? rateMap.get(empId) ?? 0);
      // ISO week-year bucket
      const d = new Date(e.work_date);
      const weekKey = isoWeekKey(d);

      if (!byEmployee.has(empId)) {
        byEmployee.set(empId, { total: 0, weekBuckets: new Map(), rate });
      }
      const slot = byEmployee.get(empId)!;
      slot.total += Number(e.hours);
      slot.weekBuckets.set(weekKey, (slot.weekBuckets.get(weekKey) ?? 0) + Number(e.hours));
      if (!slot.rate && rate) slot.rate = rate;
    }

    // Compute pay per employee
    const items = Array.from(byEmployee.entries()).map(([empId, agg]) => {
      let regular = 0;
      let overtime = 0;
      for (const wkHours of agg.weekBuckets.values()) {
        if (wkHours > 40) {
          regular += 40;
          overtime += wkHours - 40;
        } else {
          regular += wkHours;
        }
      }
      const rate = agg.rate;
      const gross = +(regular * rate + overtime * rate * 1.5).toFixed(2);
      const fica = +(gross * deduction_rate).toFixed(2);
      const net = +(gross - fica).toFixed(2);
      return {
        employee_user_id: empId,
        employee_name: nameMap.get(empId) ?? "Unknown",
        total_hours: +agg.total.toFixed(2),
        regular_hours: +regular.toFixed(2),
        overtime_hours: +overtime.toFixed(2),
        hourly_rate: rate,
        gross,
        deductions: { fica },
        net,
      };
    });

    const total_gross = items.reduce((s, i) => s + i.gross, 0);
    const total_net = items.reduce((s, i) => s + i.net, 0);

    if (dry_run) {
      return new Response(
        JSON.stringify({ dry_run: true, items, total_gross, total_net, employee_count: items.length }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create run
    const { data: run, error: runErr } = await supabase
      .from("payroll_runs")
      .insert({
        user_id: userId,
        period_start,
        period_end,
        status: "processed",
        total_gross,
        total_net,
        employee_count: items.length,
        processed_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (runErr) throw runErr;

    // Insert run items + pay stubs
    for (const item of items) {
      const { data: stub, error: stubErr } = await supabase
        .from("employee_pay_stubs")
        .insert({
          user_id: userId,
          period_start,
          period_end,
          gross_amount: item.gross,
          net_amount: item.net,
          deductions: item.deductions,
        })
        .select()
        .single();
      if (stubErr) throw stubErr;

      await supabase.from("payroll_run_items").insert({
        user_id: userId,
        run_id: run.id,
        employee_user_id: item.employee_user_id,
        total_hours: item.total_hours,
        regular_hours: item.regular_hours,
        overtime_hours: item.overtime_hours,
        hourly_rate: item.hourly_rate,
        gross: item.gross,
        deductions: item.deductions,
        net: item.net,
        pay_stub_id: stub.id,
      });
    }

    return new Response(
      JSON.stringify({ run_id: run.id, total_gross, total_net, employee_count: items.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[process-payroll-run]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function isoWeekKey(d: Date): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((+date - +yearStart) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}
