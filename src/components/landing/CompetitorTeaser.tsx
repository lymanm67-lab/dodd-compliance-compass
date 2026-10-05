import { Link } from "react-router-dom";
import { Check, Minus, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type V = true | false | "p";
const rows: { label: string; f: V; p: V; x: V }[] = [
  { label: "Certification, funding & audit readiness", f: true, p: false, x: false },
  { label: "Mock audits & POC builder", f: true, p: false, x: false },
  { label: "Waiver billing & county board export", f: true, p: true, x: true },
  { label: "eMAR & med pass", f: true, p: "p", x: true },
  { label: "EVV, scheduling, HR", f: true, p: "p", x: "p" },
  { label: "AI compliance coach", f: true, p: false, x: "p" },
];

const Cell = ({ v }: { v: V }) =>
  v === true ? <Check className="h-5 w-5 text-primary mx-auto" aria-label="Yes" />
  : v === false ? <X className="h-5 w-5 text-muted-foreground mx-auto" aria-label="No" />
  : <Minus className="h-5 w-5 text-accent-foreground mx-auto" aria-label="Partial" />;

export function CompetitorTeaser() {
  return (
    <section className="py-16 px-4 bg-muted/40">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-foreground text-center">Why FocusOS is the strategic choice</h2>
        <p className="mt-3 text-muted-foreground text-center max-w-2xl mx-auto">
          Primary Solutions and Xoomia help you bill and chart. FocusOS also keeps you certified, funded and audit-ready. Use it on its own or alongside the system you already have.
        </p>
        <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-sm font-semibold text-foreground">Capability</th>
                <th className="px-3 py-3 text-sm font-semibold text-primary text-center">FocusOS</th>
                <th className="px-3 py-3 text-sm font-semibold text-foreground text-center">Primary Solutions</th>
                <th className="px-3 py-3 text-sm font-semibold text-foreground text-center">Xoomia</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-sm text-foreground">{r.label}</td>
                  <td className="px-3 py-3"><Cell v={r.f} /></td>
                  <td className="px-3 py-3"><Cell v={r.p} /></td>
                  <td className="px-3 py-3"><Cell v={r.x} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 text-center">
          <Button asChild>
            <Link to="/compare/primary-solutions">See the full comparison <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
