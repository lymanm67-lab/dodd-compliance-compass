import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Plus, Trash2, Send, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

type LineItem = { description: string; amount: string; quantity: string };

type CreatedInvoice = {
  id: string;
  number: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  amount_due: number;
  status: string;
  due_date: string | null;
};

const blankLine = (): LineItem => ({ description: "", amount: "", quantity: "1" });

export default function ManualInvoiceSender({ defaultEmail }: { defaultEmail?: string }) {
  const [email, setEmail] = useState(defaultEmail || "");
  const [name, setName] = useState("");
  const [memo, setMemo] = useState("");
  const [daysUntilDue, setDaysUntilDue] = useState("30");
  const [lines, setLines] = useState<LineItem[]>([blankLine()]);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<CreatedInvoice | null>(null);

  const total = lines.reduce((sum, l) => {
    const amt = parseFloat(l.amount) || 0;
    const qty = parseInt(l.quantity) || 1;
    return sum + amt * qty;
  }, 0);

  const updateLine = (i: number, field: keyof LineItem, value: string) => {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));
  };

  const sendInvoice = async () => {
    if (!email.trim()) return toast.error("Customer email required");
    const cleanLines = lines
      .filter((l) => l.description.trim() && parseFloat(l.amount) > 0)
      .map((l) => ({
        description: l.description.trim(),
        amount: parseFloat(l.amount),
        quantity: parseInt(l.quantity) || 1,
      }));
    if (cleanLines.length === 0) return toast.error("Add at least one line item with amount > 0");

    setLoading(true);
    setCreated(null);
    try {
      const { data, error } = await supabase.functions.invoke("create-manual-invoice", {
        body: {
          email: email.trim(),
          name: name.trim() || undefined,
          daysUntilDue: parseInt(daysUntilDue) || 30,
          memo: memo.trim() || undefined,
          lineItems: cleanLines,
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setCreated((data as any).invoice);
      toast.success("Invoice sent — Stripe emailed the Pay Now link");
    } catch (err: any) {
      toast.error(err.message || "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <Card className="overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-600" />
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg">Send Manual Invoice</CardTitle>
            <p className="text-xs text-muted-foreground">
              Creates a Stripe invoice and emails the customer a hosted Pay Now link (card or ACH).
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-email">Customer email *</Label>
              <Input id="inv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="customer@example.com" />
            </div>
            <div>
              <Label htmlFor="inv-name">Customer name (new customers only)</Label>
              <Input id="inv-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <Label htmlFor="inv-days">Due in (days)</Label>
              <Input id="inv-days" type="number" min={1} value={daysUntilDue} onChange={(e) => setDaysUntilDue(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Line items</Label>
            <div className="space-y-2 mt-2">
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-start">
                  <Input className="col-span-6" placeholder="Description" value={l.description} onChange={(e) => updateLine(i, "description", e.target.value)} />
                  <Input className="col-span-3" type="number" min={0} step="0.01" placeholder="Amount (USD)" value={l.amount} onChange={(e) => updateLine(i, "amount", e.target.value)} />
                  <Input className="col-span-2" type="number" min={1} placeholder="Qty" value={l.quantity} onChange={(e) => updateLine(i, "quantity", e.target.value)} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="col-span-1"
                    onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}
                    disabled={lines.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setLines((prev) => [...prev, blankLine()])}>
              <Plus className="h-4 w-4 mr-1" /> Add line item
            </Button>
          </div>

          <div>
            <Label htmlFor="inv-memo">Memo / notes (optional)</Label>
            <Textarea id="inv-memo" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Shown on the invoice" rows={2} />
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <div className="text-sm">
              <span className="text-muted-foreground">Total: </span>
              <span className="text-lg font-bold">${total.toFixed(2)}</span>
            </div>
            <Button onClick={sendInvoice} disabled={loading} className="bg-gradient-to-r from-emerald-500 to-teal-600">
              <Send className="h-4 w-4 mr-2" />
              {loading ? "Sending…" : "Create & Email Invoice"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {created && (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader>
            <CardTitle className="text-base">Invoice {created.number || created.id} sent ✓</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>Status: <span className="font-medium capitalize">{created.status}</span></div>
            <div>Amount due: <span className="font-medium">${(created.amount_due / 100).toFixed(2)}</span></div>
            {created.due_date && <div>Due: {new Date(created.due_date).toLocaleDateString()}</div>}
            <div className="flex gap-2 pt-2">
              {created.hosted_invoice_url && (
                <Button asChild variant="outline" size="sm">
                  <a href={created.hosted_invoice_url} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-3 w-3 mr-1" /> Hosted page
                  </a>
                </Button>
              )}
              {created.invoice_pdf && (
                <Button asChild variant="outline" size="sm">
                  <a href={created.invoice_pdf} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-3 w-3 mr-1" /> PDF
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
