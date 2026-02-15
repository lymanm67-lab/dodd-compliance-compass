import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[AFFILIATE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("Not authenticated");

    const { action } = await req.json();
    logStep("Action requested", { action, userId: user.id });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // ─── ENROLL: Create affiliate profile + Stripe Connect account ───
    if (action === "enroll") {
      // Check if already enrolled
      const { data: existing } = await supabaseClient
        .from("affiliate_profiles")
        .select("id, referral_code, stripe_onboarding_complete")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        logStep("Already enrolled", { affiliateId: existing.id });
        return new Response(JSON.stringify({ 
          already_enrolled: true, 
          referral_code: existing.referral_code,
          onboarding_complete: existing.stripe_onboarding_complete,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Generate unique referral code
      const referralCode = `FOS-${user.id.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

      // Create Stripe Connect Express account
      const account = await stripe.accounts.create({
        type: "express",
        email: user.email,
        metadata: { user_id: user.id, referral_code: referralCode },
        capabilities: {
          transfers: { requested: true },
        },
      });
      logStep("Stripe Connect account created", { accountId: account.id });

      // Save affiliate profile
      const { data: profile, error: insertError } = await supabaseClient
        .from("affiliate_profiles")
        .insert({
          user_id: user.id,
          referral_code: referralCode,
          stripe_connect_account_id: account.id,
        })
        .select()
        .single();

      if (insertError) throw new Error(`Failed to create affiliate profile: ${insertError.message}`);

      // Create onboarding link
      const origin = req.headers.get("origin") || "https://lovable.dev";
      const accountLink = await stripe.accountLinks.create({
        account: account.id,
        refresh_url: `${origin}/affiliate?refresh=true`,
        return_url: `${origin}/affiliate?onboarding=complete`,
        type: "account_onboarding",
      });

      return new Response(JSON.stringify({
        referral_code: referralCode,
        onboarding_url: accountLink.url,
        affiliate_id: profile.id,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── ONBOARDING LINK: Get a new onboarding/dashboard link ───
    if (action === "onboarding_link" || action === "dashboard_link") {
      const { data: profile } = await supabaseClient
        .from("affiliate_profiles")
        .select("stripe_connect_account_id, stripe_onboarding_complete")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile?.stripe_connect_account_id) {
        throw new Error("No affiliate profile found");
      }

      const origin = req.headers.get("origin") || "https://lovable.dev";

      if (profile.stripe_onboarding_complete && action === "dashboard_link") {
        // Create login link for existing connected account
        const loginLink = await stripe.accounts.createLoginLink(
          profile.stripe_connect_account_id
        );
        return new Response(JSON.stringify({ url: loginLink.url }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Create new onboarding link
      const accountLink = await stripe.accountLinks.create({
        account: profile.stripe_connect_account_id,
        refresh_url: `${origin}/affiliate?refresh=true`,
        return_url: `${origin}/affiliate?onboarding=complete`,
        type: "account_onboarding",
      });

      return new Response(JSON.stringify({ url: accountLink.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── CHECK STATUS: Verify Connect onboarding status ───
    if (action === "check_status") {
      const { data: profile } = await supabaseClient
        .from("affiliate_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) {
        return new Response(JSON.stringify({ enrolled: false }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Check Stripe account status
      if (profile.stripe_connect_account_id && !profile.stripe_onboarding_complete) {
        const account = await stripe.accounts.retrieve(profile.stripe_connect_account_id);
        if (account.details_submitted) {
          await supabaseClient
            .from("affiliate_profiles")
            .update({ stripe_onboarding_complete: true })
            .eq("id", profile.id);
          profile.stripe_onboarding_complete = true;
          logStep("Onboarding marked complete", { accountId: account.id });
        }
      }

      // Get referral stats
      const { data: referrals } = await supabaseClient
        .from("referral_tracking")
        .select("id, status, subscribed_at")
        .eq("affiliate_id", profile.id);

      const { data: commissions } = await supabaseClient
        .from("affiliate_commissions")
        .select("amount, status")
        .eq("affiliate_id", profile.id);

      const totalEarned = commissions?.reduce((sum, c) => sum + Number(c.amount), 0) || 0;
      const totalPaid = commissions?.filter(c => c.status === "paid").reduce((sum, c) => sum + Number(c.amount), 0) || 0;
      const pendingAmount = commissions?.filter(c => c.status === "pending").reduce((sum, c) => sum + Number(c.amount), 0) || 0;

      return new Response(JSON.stringify({
        enrolled: true,
        profile: {
          referral_code: profile.referral_code,
          stripe_onboarding_complete: profile.stripe_onboarding_complete,
          commission_rate: profile.commission_rate,
          commission_duration_months: profile.commission_duration_months,
          min_payout_threshold: profile.min_payout_threshold,
          status: profile.status,
          created_at: profile.created_at,
        },
        stats: {
          total_referrals: referrals?.length || 0,
          signed_up: referrals?.filter(r => r.status === "signed_up" || r.status === "subscribed").length || 0,
          subscribed: referrals?.filter(r => r.status === "subscribed").length || 0,
          total_earned: totalEarned,
          total_paid: totalPaid,
          pending_amount: pendingAmount,
        },
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── TRACK CLICK: Record a referral link click (public) ───
    if (action === "track_click") {
      const { referral_code } = await req.json();

      // Input validation
      if (!referral_code || typeof referral_code !== 'string') {
        return new Response(JSON.stringify({ error: "Invalid referral code" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Validate format and length to prevent abuse
      if (referral_code.length > 50 || !/^[A-Za-z0-9\-]+$/.test(referral_code)) {
        return new Response(JSON.stringify({ error: "Invalid referral code format" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }
      
      const { data: affiliate } = await supabaseClient
        .from("affiliate_profiles")
        .select("id")
        .eq("referral_code", referral_code)
        .eq("status", "active")
        .maybeSingle();

      if (!affiliate) {
        return new Response(JSON.stringify({ error: "Invalid referral code" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 404,
        });
      }

      await supabaseClient
        .from("referral_tracking")
        .insert({
          affiliate_id: affiliate.id,
          referral_code,
          status: "clicked",
        });

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
