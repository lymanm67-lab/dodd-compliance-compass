import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  FileSignature, Save, Camera, Upload, CheckCircle2, X, Image as ImageIcon, Trash2,
  FilePlus2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { applyDefaults, getFormDefaults, saveFormDefaults } from "@/lib/zions/formDefaults";
import { ConvertToTemplateDialog } from "./ConvertToTemplateDialog";
import { FormsLibraryDrawer } from "./FormsLibraryDrawer";

const LS_KEY = "zions_signoffs_v1";
const SIGNOFF_STICKY = ["signer_name", "initials"] as const;

const POLICIES = [
  {
    id: "abuse_mui",
    title: "Abuse, Neglect & MUI/UI reporting (OAC 5123-17-02)",
    body: "I understand my duty to recognize and immediately report any suspected abuse, neglect, exploitation, misappropriation, or Major/Unusual Incident (MUI/UI) per OAC 5123-17-02, including notifying the agency, county board, and DODD as required.",
  },
  {
    id: "code_of_ethics",
    title: "Code of Ethics / DSP Code of Conduct",
    body: "I will uphold the NADSP Code of Ethics and Zion's Caregivers DSP Code of Conduct — promoting dignity, integrity, person-centered support, professional boundaries, and zero tolerance for discrimination or retaliation.",
  },
  {
    id: "mandated_reporter",
    title: "Mandated Reporter acknowledgment",
    body: "I acknowledge that I am a mandated reporter under Ohio law and will report any suspected abuse, neglect, or exploitation of children, adults with developmental disabilities, or older adults to the appropriate authority without delay.",
  },
  {
    id: "confidentiality",
    title: "Confidentiality agreement (individual & family)",
    body: "I will keep all information about individuals served and their families strictly confidential, share it only on a need-to-know basis for service delivery, and never discuss it on social media, in public, or with unauthorized persons.",
  },
  {
    id: "drug_free",
    title: "Drug-Free Workplace policy",
    body: "I agree to remain free from the influence of alcohol, illegal drugs, marijuana, and misused prescription medications while on duty, and to submit to reasonable-suspicion or post-incident testing as agency policy requires.",
  },
  {
    id: "person_centered",
    title: "Person-Centered Philosophy & Rights of Individuals Served",
    body: "I will deliver supports that honor each individual's rights, choices, preferences, communication style, and ISP outcomes, and will protect their freedom from coercion, restraint, seclusion, and unnecessary restriction.",
  },
  {
    id: "incident_response",
    title: "Incident response & emergency procedures",
    body: "I have reviewed agency emergency procedures (medical, fire, severe weather, missing person, vehicle accident) and will follow the incident response chain — secure safety first, render aid, notify supervisor, document, and file MUI/UI within required timeframes.",
  },
  {
    id: "social_media",
    title: "Social Media & electronic communications policy",
    body: "I will not post photos, videos, names, or any identifying information about individuals served, families, or coworkers on social media or messaging apps, and I will keep agency communications on approved channels only.",
  },
  {
    id: "tb_screening",
    title: "Tuberculosis (TB) screening attestation",
    body: "I attest that I have completed the required TB screening (PPD, IGRA blood test, or symptom questionnaire as applicable), results were reviewed, and I will notify the agency if I develop active TB symptoms.",
  },
  {
    id: "bci_consent",
    title: "Background check / BCI consent & disclosure",
    body: "I consent to Ohio BCI and FBI criminal records checks, database registry checks (Abuser, OIG, SAM, Nurse Aide), and ongoing rap-back monitoring, and I will disclose any new arrests, charges, or convictions within 14 days per OAC 5123-2-02.",
  },
  {
    id: "handbook",
    title: "Employee Handbook acknowledgment",
    body: "I acknowledge that I have received, read, and understand the Zion's Caregivers Employee Handbook including conduct, attendance, and dress code expectations.",
  },
  {
    id: "hipaa",
    title: "HIPAA Privacy attestation",
    body: "I will safeguard Protected Health Information (PHI), access it only for authorized purposes, and report any suspected privacy or security incident immediately.",
  },
  {
    id: "bbp",
    title: "Bloodborne Pathogens — annual refresher",
    body: "I have completed the annual Bloodborne Pathogens training, understand exposure-control procedures, PPE use, and post-exposure follow-up.",
  },
  {
    id: "vehicle",
    title: "Vehicle Use Agreement (NMT staff)",
    body: "I agree to follow safe-driving rules, maintain a valid Ohio license & insurance, log every trip in the Transportation Log, and report incidents within 24 hours.",
  },
] as const;


type PolicyId = typeof POLICIES[number]["id"];

interface SignOff {
  id: string;
  policy_id: PolicyId;
  signer_name: string;
  initials: string;
  signed_date: string;
  signed_at: string;
  evidence_image?: string; // base64 of scanned paper
}

export function ZionsSignOffsForm({
  demo = false,
  onContinue,
}: { demo?: boolean; onContinue?: () => void }) {
  const { user } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [records, setRecords] = useState<SignOff[]>(() => {
    if (demo) return demoRecords();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return [];
  });

  const defaults = !demo ? getFormDefaults<{ signer_name: string; initials: string }>(undefined, "signoff") : {};
  const [signer, setSigner] = useState(applyDefaults(
    { signer_name: demo ? "Jamie Davis, DSP" : "", initials: demo ? "JD" : "" },
    defaults,
  ));
  const emptyChecked = () => POLICIES.reduce((acc, p) => { acc[p.id] = false; return acc; }, {} as Record<PolicyId, boolean>);
  const [checked, setChecked] = useState<Record<PolicyId, boolean>>(emptyChecked);

  const [scanForPolicy, setScanForPolicy] = useState<PolicyId | null>(null);

  // Upload-to-library state
  const uploadRef = useRef<HTMLInputElement>(null);
  const [uploadImage, setUploadImage] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState<string>("");
  const [convertOpen, setConvertOpen] = useState(false);

  const handleLibraryUpload = async (file: File) => {
    const b64 = await fileToBase64(file);
    setUploadImage(b64);
    setUploadName(file.name.replace(/\.[^.]+$/, ""));
    setConvertOpen(true);
    if (uploadRef.current) uploadRef.current.value = "";
  };

  useEffect(() => {
    if (demo) return;
    try { localStorage.setItem(LS_KEY, JSON.stringify(records)); } catch { /* ignore */ }
  }, [records, demo]);

  const completedIds = new Set(records.map(r => r.policy_id));

  const handleScanFile = async (file: File, policyId: PolicyId) => {
    const b64 = await fileToBase64(file);
    setRecords(r => [{
      id: crypto.randomUUID(),
      policy_id: policyId,
      signer_name: signer.signer_name || "(scanned paper)",
      initials: signer.initials || "—",
      signed_date: new Date().toISOString().slice(0, 10),
      signed_at: new Date().toISOString(),
      evidence_image: b64,
    }, ...r]);
    toast.success(`${POLICIES.find(p => p.id === policyId)?.title.split(" —")[0]} — paper scan attached.`);
    setScanForPolicy(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const saveAll = () => {
    const selected = POLICIES.filter(p => checked[p.id] && !completedIds.has(p.id));
    if (!selected.length) { toast.error("Check at least one new policy to sign."); return; }
    if (!signer.signer_name.trim() || !signer.initials.trim()) {
      toast.error("Enter your full name and initials.");
      return;
    }
    const now = new Date();
    const newOnes: SignOff[] = selected.map(p => ({
      id: crypto.randomUUID(),
      policy_id: p.id,
      signer_name: signer.signer_name.trim(),
      initials: signer.initials.trim().toUpperCase(),
      signed_date: now.toISOString().slice(0, 10),
      signed_at: now.toISOString(),
    }));
    setRecords(r => [...newOnes, ...r]);
    setChecked(emptyChecked());
    if (!demo) saveFormDefaults(user?.id, "signoff", signer, SIGNOFF_STICKY as any);
    toast.success(`${newOnes.length} sign-off${newOnes.length > 1 ? "s" : ""} recorded.`);
  };

  const remove = (id: string) => setRecords(r => r.filter(x => x.id !== id));

  const allDone = POLICIES.every(p => completedIds.has(p.id));

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && scanForPolicy) handleScanFile(file, scanForPolicy);
        }}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleLibraryUpload(file);
        }}
      />

      {/* Upload any form / log to the Forms Library */}
      <Card className="border-violet-200 bg-violet-50/40">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-violet-500/15 p-2 text-violet-700">
              <FilePlus2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-sm text-slate-900">Upload a form, log, or policy</div>
              <p className="text-xs text-slate-200 mt-0.5">
                Snap or upload any paper document. We'll ask if you want to convert it into an
                editable, fillable form and save it to your <strong>Forms Library</strong> for reuse.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="bg-violet-600 hover:bg-violet-700 text-white gap-1"
              size="sm"
            >
              <Upload className="h-4 w-4" /> Upload form
            </Button>
            <FormsLibraryDrawer />
          </div>
        </CardContent>
      </Card>

      <ConvertToTemplateDialog
        open={convertOpen}
        imageBase64={uploadImage}
        suggestedName={uploadName}
        onClose={() => setConvertOpen(false)}
        onSaved={() => {
          setUploadImage(null);
          toast.success("Saved to Forms Library — open it from the button above.");
        }}
      />


      <Card className="border-amber-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-200">
            <FileSignature className="h-5 w-5 text-amber-500" />
            Forms & Sign-offs
            {allDone && <Badge className="bg-emerald-600 hover:bg-emerald-600">All complete</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-200">Full name</Label>
              <Input
                value={signer.signer_name}
                onChange={e => setSigner(s => ({ ...s, signer_name: e.target.value }))}
                placeholder="Jane Doe, DSP"
              />
            </div>
            <div>
              <Label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-200">Initials</Label>
              <Input
                maxLength={5}
                value={signer.initials}
                onChange={e => setSigner(s => ({ ...s, initials: e.target.value.toUpperCase() }))}
                placeholder="JD"
              />
            </div>
          </div>

          <div className="space-y-2">
            {POLICIES.map(p => {
              const done = records.find(r => r.policy_id === p.id);
              return (
                <div
                  key={p.id}
                  className={`rounded-lg border p-3 ${done ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white"}`}
                >
                  <div className="flex items-start gap-3">
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <input
                        type="checkbox"
                        checked={checked[p.id]}
                        onChange={() => setChecked(c => ({ ...c, [p.id]: !c[p.id] }))}
                        className="h-4 w-4 rounded border-slate-300 text-amber-600 mt-1 shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-sm text-slate-900 min-w-0 break-words">{p.title}</div>
                        {!done && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => { setScanForPolicy(p.id); fileRef.current?.click(); }}
                            className="gap-1 shrink-0 h-7 px-2 text-xs"
                            title="Scan paper form"
                          >
                            <Camera className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Scan paper</span>
                            <span className="sm:hidden">Scan</span>
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-slate-200 mt-1 break-words">{p.body}</p>
                      {done && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-200">
                          <Badge variant="secondary" className="font-mono">{done.initials}</Badge>
                          <span>{done.signer_name}</span>
                          <span className="text-slate-500">· {done.signed_date}</span>
                          {done.evidence_image && (
                            <a
                              href={done.evidence_image}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-amber-700 hover:underline"
                            >
                              <ImageIcon className="h-3 w-3" /> View scan
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => remove(done.id)}
                            className="ml-auto text-slate-400 hover:text-red-600"
                            aria-label="Remove sign-off"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={saveAll} className="bg-amber-600 hover:bg-amber-700 text-white flex-1 sm:flex-none">
              <Save className="h-4 w-4 mr-2" /> Sign & save selected
            </Button>
            {onContinue && (
              <Button variant="outline" onClick={onContinue} className="flex-1 sm:flex-none">
                Continue — Pay & Documents
              </Button>
            )}
          </div>

          <p className="text-[11px] text-slate-300">
            Sign-offs are stored locally on this device. To sync to the agency record, an admin must enable the Sign-Off database connector.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/* helpers */

function fileToBase64(f: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(f);
  });
}

function demoRecords(): SignOff[] {
  const yesterday = new Date(Date.now() - 86400000);
  return [
    {
      id: crypto.randomUUID(),
      policy_id: "hipaa",
      signer_name: "Jamie Davis, DSP",
      initials: "JD",
      signed_date: yesterday.toISOString().slice(0, 10),
      signed_at: yesterday.toISOString(),
    },
  ];
}
