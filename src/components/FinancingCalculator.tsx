import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CreditCard, Calendar, Sparkles, HelpCircle } from "lucide-react";

type FinancingOption = {
  id: string;
  provider: string;
  display_name: string;
  description: string | null;
  min_amount_cents: number;
  max_amount_cents: number;
  apr_estimate: string | null;
  term_months_min: number | null;
  term_months_max: number | null;
  application_url: string | null;
};

interface Props {
  /** Price in dollars (e.g. 2500 for $2,500) */
  priceUsd: number;
  className?: string;
}

/**
 * Drop-in financing widget. Shows "As low as $X/mo" for any sales page.
 */
export const FinancingCalculator = ({ priceUsd, className = "" }: Props) => {
  const [options, setOptions] = useState<FinancingOption[]>([]);

  useEffect(() => {
    supabase
      .from("financing_options")
      .select("*")
      .eq("enabled", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => setOptions((data as FinancingOption[]) || []));
  }, []);

  const cents = priceUsd * 100;
  const eligible = options.filter(
    (o) => cents >= o.min_amount_cents && cents <= o.max_amount_cents,
  );
  if (eligible.length === 0) return null;

  const best = eligible.reduce((acc, o) =>
    (o.term_months_max ?? 0) > (acc.term_months_max ?? 0) ? o : acc,
  );
  const months = best.term_months_max ?? 12;
  const monthly = Math.ceil(priceUsd / months);

  return (
    <Card className={`bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30 ${className}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/20 p-2">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">As low as</p>
            <p className="text-2xl font-bold">
              ${monthly.toLocaleString()}<span className="text-base font-normal text-muted-foreground">/mo</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {months} months via {best.display_name}
              {best.apr_estimate ? ` (${best.apr_estimate})` : ""}
            </p>
            {eligible.length > 1 && (
              <p className="mt-2 text-xs text-foreground/70 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-primary" />
                {eligible.length} financing options available at checkout
              </p>
            )}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <HelpCircle className="h-3 w-3" />
                  How does Buy Now, Pay Later work?
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 text-sm" side="top">
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold">At checkout you'll see:</p>
                    <ul className="mt-1 ml-4 list-disc space-y-1 text-xs text-muted-foreground">
                      <li><span className="font-medium text-foreground">Affirm</span> — 3, 6, 12, or 36 monthly payments. Soft credit check, instant decision, 0–36% APR.</li>
                      <li><span className="font-medium text-foreground">Klarna</span> — Split into 4 interest-free payments every 2 weeks. No credit impact.</li>
                      <li><span className="font-medium text-foreground">PayPal Pay Later</span> — Pay in 4 (interest-free) or monthly over 6–24 months via your PayPal account.</li>
                    </ul>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">You get paid in full upfront</span> — the financing provider collects from the client. No risk to you.
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancingCalculator;
