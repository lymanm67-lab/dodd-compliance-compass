import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Search, CheckCircle2, AlertCircle, Calendar, DollarSign, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManualInvoiceSender from "@/components/admin/ManualInvoiceSender";
import { toast } from "sonner";

type Subscription = {
  id: string;
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
  plan_name: string;
  amount: number;
  currency: string;
  interval: string;
  interval_count: number;
};

type Result = {
  found: boolean;
  customer?: { id: string; email: string | null; name: string | null };
  subscriptions?: Subscription[];
};

const DEFAULT_EMAIL = "Tlchomes@yahoo.com";

const formatMoney = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);

const intervalLabel = (s: Subscription) => {
  const n = s.interval_count > 1 ? `${s.interval_count} ${s.interval}s` : `per ${s.interval}`;
  return s.interval === "one_time" ? "one-time" : n;
};

const statusColor: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  trialing: "bg-blue-100 text-blue-800 border-blue-200",
  past_due: "bg-amber-100 text-amber-800 border-amber-200",
  canceled: "bg-rose-100 text-rose-800 border-rose-200",
  incomplete: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function CustomerBillingSummaryPage() {
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [customerId, setCustomerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const fetchSummary = async (overrides?: { email?: string; customerId?: string }) => {
    const targetEmail = (overrides?.email ?? email).trim();
    const targetId = (overrides?.customerId ?? customerId).trim();
    if (!targetEmail && !targetId) {
      toast.error("Enter a customer email or Stripe customer ID");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-billing-summary", {
        body: { email: targetEmail, customerId: targetId },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setResult(data as Result);
      if (!(data as Result).found) toast.message("No Stripe customer found");
    } catch (err: any) {
      toast.error(err.message || "Failed to load billing summary");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary({ email: DEFAULT_EMAIL });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
          <CreditCard className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Customer Billing Summary</h1>
          <p className="text-sm text-muted-foreground">
            Live subscription details from Stripe.
          </p>
        </div>
      </motion.div>

      <Tabs defaultValue="lookup" className="space-y-4">
        <TabsList>
          <TabsTrigger value="lookup"><Search className="h-4 w-4 mr-2" />Lookup</TabsTrigger>
          <TabsTrigger value="invoice"><FileText className="h-4 w-4 mr-2" />Send Invoice</TabsTrigger>
        </TabsList>

        <TabsContent value="lookup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Look up customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchSummary();
                }}
                className="space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="email"
                    placeholder="customer@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="text"
                    placeholder="or cus_XXXXXXXX"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={loading}>
                    <Search className="h-4 w-4 mr-2" />
                    {loading ? "Loading…" : "Look up"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Tip: if email lookup fails, paste the Stripe customer ID (cus_…) from the Stripe Dashboard.
                </p>
              </form>
            </CardContent>
          </Card>

          {result?.found && result.customer && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Customer</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> {result.customer.name || "—"}</div>
                  <div><span className="text-muted-foreground">Email:</span> {result.customer.email}</div>
                  <div className="text-xs text-muted-foreground">Stripe ID: {result.customer.id}</div>
                </CardContent>
              </Card>

              {result.subscriptions && result.subscriptions.length > 0 ? (
                result.subscriptions.map((s) => (
                  <Card key={s.id} className="overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg">{s.plan_name}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">{s.id}</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full border capitalize ${
                          statusColor[s.status] || "bg-slate-100 text-slate-800 border-slate-200"
                        }`}
                      >
                        {s.status === "active" ? (
                          <CheckCircle2 className="inline h-3 w-3 mr-1" />
                        ) : (
                          <AlertCircle className="inline h-3 w-3 mr-1" />
                        )}
                        {s.status.replace("_", " ")}
                      </span>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3">
                        <DollarSign className="h-5 w-5 text-emerald-600" />
                        <div>
                          <div className="text-xs text-muted-foreground">Billing amount</div>
                          <div className="font-semibold">
                            {formatMoney(s.amount, s.currency)}
                          </div>
                          <div className="text-xs text-muted-foreground">{intervalLabel(s)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-indigo-600" />
                        <div>
                          <div className="text-xs text-muted-foreground">Next payment due</div>
                          <div className="font-semibold">
                            {s.current_period_end
                              ? new Date(s.current_period_end).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
                              : "—"}
                          </div>
                          {s.cancel_at_period_end && (
                            <div className="text-xs text-rose-600">Cancels at period end</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-purple-600" />
                        <div>
                          <div className="text-xs text-muted-foreground">Currency</div>
                          <div className="font-semibold">{s.currency}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-muted-foreground">
                    No subscriptions found for this customer.
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}

          {result && !result.found && (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                No Stripe customer found for that email.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="invoice">
          <ManualInvoiceSender defaultEmail={result?.customer?.email || email} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
