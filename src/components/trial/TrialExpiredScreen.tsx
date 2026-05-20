import { useTrialAccess } from "@/hooks/useTrialAccess";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

export function TrialExpiredScreen() {
  const t = useTrialAccess();
  if (t.loading || !t.trialExpired) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-background/95 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-card border rounded-2xl shadow-2xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold">Your Enterprise trial has ended</h1>
        <p className="text-muted-foreground">
          {t.agencyName ? `${t.agencyName}'s` : "Your"} 15-day trial of FocusOS™ Enterprise is complete. To restore access for you and your team, upgrade now or talk to sales.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
          <Button asChild size="lg">
            <Link to="/pricing">Upgrade to Enterprise</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="mailto:info@focuseddriven.com?subject=Enterprise%20conversion">Talk to sales</a>
          </Button>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-xs text-muted-foreground underline mt-4"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
