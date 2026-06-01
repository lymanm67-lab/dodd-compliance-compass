import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, UserPlus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { addClient, type PortalClient } from "@/lib/zions/portalRoster";

export function AddClientDialog({ onAdded }: { onAdded?: (c: PortalClient) => void }) {
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("OH");
  const [zip, setZip] = useState("");
  const [medicaid, setMedicaid] = useState("");
  const [uci, setUci] = useState("");
  const [waiver, setWaiver] = useState<PortalClient["waiver_type"]>("IO");
  const [county, setCounty] = useState("");
  const [ssaName, setSsaName] = useState("");
  const [ssaPhone, setSsaPhone] = useState("");
  const [diagnosis, setDiagnosis] = useState("");

  const reset = () => {
    setFirst(""); setLast(""); setDob(""); setAddress(""); setCity(""); setZip("");
    setMedicaid(""); setUci(""); setWaiver("IO"); setCounty("");
    setSsaName(""); setSsaPhone(""); setDiagnosis("");
  };

  const submit = () => {
    if (!first.trim() || !last.trim()) {
      toast.error("First and last name are required");
      return;
    }
    if (!medicaid.trim() || !/^\d{12}$/.test(medicaid.trim())) {
      toast.error("Medicaid # must be 12 digits (Ohio MCD ID)");
      return;
    }
    if (!dob) {
      toast.error("Date of birth is required for DODD billing");
      return;
    }
    if (!county.trim()) {
      toast.error("County Board of DD is required");
      return;
    }
    const c = addClient({
      first_name: first.trim(),
      last_name: last.trim(),
      address: address.trim() || undefined,
      city: city.trim() || undefined,
      state: state.trim() || undefined,
      zip_code: zip.trim() || undefined,
      medicaid_number: medicaid.trim(),
      dodd_uci: uci.trim() || undefined,
      date_of_birth: dob,
      waiver_type: waiver,
      county_board: county.trim(),
      ssa_name: ssaName.trim() || undefined,
      ssa_phone: ssaPhone.trim() || undefined,
      primary_diagnosis: diagnosis.trim() || undefined,
    });
    toast.success(`Added ${c.first_name} ${c.last_name}`);
    reset();
    setOpen(false);
    onAdded?.(c);
  };

  const selectCls = "w-full text-sm border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <UserPlus className="h-4 w-4 mr-1" /> Add client
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Client</DialogTitle>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Fields marked * required for DODD waiver billing & EVV compliance
          </p>
        </DialogHeader>

        {/* Identity */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Identity</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">First name *</Label>
              <Input value={first} onChange={(e) => setFirst(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Last name *</Label>
              <Input value={last} onChange={(e) => setLast(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Date of birth *</Label>
              <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Primary diagnosis</Label>
              <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Autism, IDD" />
            </div>
          </div>
        </div>

        {/* DODD / Medicaid */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">DODD &amp; Medicaid</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Medicaid # (MCD ID) *</Label>
              <Input value={medicaid} onChange={(e) => setMedicaid(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="12-digit number" inputMode="numeric" />
            </div>
            <div>
              <Label className="text-xs">DODD UCI</Label>
              <Input value={uci} onChange={(e) => setUci(e.target.value)} placeholder="Unique Client Identifier" />
            </div>
            <div>
              <Label className="text-xs">Waiver type *</Label>
              <select className={selectCls} value={waiver} onChange={(e) => setWaiver(e.target.value as PortalClient["waiver_type"])}>
                <option value="IO">IO (Individual Options)</option>
                <option value="Level One">Level One</option>
                <option value="SELF">SELF</option>
                <option value="None">No Waiver / State Plan</option>
              </select>
            </div>
            <div>
              <Label className="text-xs">County Board of DD *</Label>
              <Input value={county} onChange={(e) => setCounty(e.target.value)} placeholder="e.g. Franklin County BDD" />
            </div>
            <div>
              <Label className="text-xs">SSA name</Label>
              <Input value={ssaName} onChange={(e) => setSsaName(e.target.value)} placeholder="Service & Support Administrator" />
            </div>
            <div>
              <Label className="text-xs">SSA phone</Label>
              <Input value={ssaPhone} onChange={(e) => setSsaPhone(e.target.value)} placeholder="(614) 555-0100" />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Service Address (for EVV)</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label className="text-xs">Street address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St" />
            </div>
            <div>
              <Label className="text-xs">City</Label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">State</Label>
                <Input value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">ZIP</Label>
                <Input value={zip} onChange={(e) => setZip(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
