import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Users, Briefcase, ClipboardList, GraduationCap, Award,
  ChevronRight, DollarSign, FileDown, Volume2, VolumeX, Copy, Check
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import {
  getPositionTemplates, PAY_GRADE_LABELS, CATEGORY_LABELS,
  type PositionTemplate
} from "@/data/positionTemplateData";
import { useDemo } from "@/contexts/DemoContext";
import { stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { getPDFHeader, getPDFFooter, getPDFHeaderStyles, PDF_BRANDING } from "@/lib/pdfBranding";

const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const handleToggle = () => {
    if (playing) { stopSpeaking(); setPlaying(false); }
    else {
      stopSpeaking(); setPlaying(true);
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92; u.pitch = 1.02;
      u.onend = () => setPlaying(false);
      u.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(u);
    }
  };
  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="gap-1.5 text-xs h-7 px-2">
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {playing ? "Stop" : label}
    </Button>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} className="h-7 w-7 p-0">
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

function TemplateCard({ template, providerType }: { template: PositionTemplate; providerType: ServiceProviderTypeId }) {
  const config = PROVIDER_TYPE_CONFIG[providerType];
  const gradeInfo = PAY_GRADE_LABELS[template.payGrade];
  const catInfo = CATEGORY_LABELS[template.category];

  const jobDescText = `${template.title}\n\n${template.description}\n\nResponsibilities:\n${template.responsibilities.map(r => `• ${r}`).join("\n")}\n\nRequirements:\n${template.requirements.map(r => `• ${r}`).join("\n")}\n\nCertifications: ${template.certifications.join(", ") || "None required"}\n\nPay Range: $${template.hourlyRange.low.toFixed(2)} - $${template.hourlyRange.high.toFixed(2)}/hr`;

  return (
    <AccordionItem value={template.id} className="border rounded-lg mb-2">
      <AccordionTrigger className="px-3 py-2.5 hover:no-underline">
        <div className="flex items-center gap-2 text-left flex-1 min-w-0">
          <Briefcase className={`h-4 w-4 ${config.color} shrink-0`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-medium">{template.title}</span>
              <Badge variant="outline" className={`text-[10px] ${gradeInfo.color}`}>{gradeInfo.label}</Badge>
              <Badge variant="outline" className={`text-[10px] ${catInfo.color}`}>{catInfo.label}</Badge>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 mr-2">
            ${template.hourlyRange.low.toFixed(2)}–${template.hourlyRange.high.toFixed(2)}/hr
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-3 pb-3">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <p className="text-sm text-muted-foreground">{template.description}</p>
            <CopyButton text={jobDescText} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <ClipboardList className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold">Key Responsibilities</span>
              </div>
              <ul className="space-y-0.5">
                {template.responsibilities.map((r, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                    <span className="shrink-0">•</span>{r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold">Requirements</span>
              </div>
              <ul className="space-y-0.5">
                {template.requirements.map((r, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                    <span className="shrink-0">•</span>{r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {template.certifications.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Award className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold">Certifications</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {template.certifications.map(c => (
                  <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                ))}
              </div>
            </div>
          )}

          {template.skills.length > 0 && (
            <div>
              <span className="text-xs font-semibold block mb-1.5">Key Skills</span>
              <div className="flex flex-wrap gap-1">
                {template.skills.map(s => (
                  <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 text-xs text-muted-foreground bg-muted/30 rounded-lg p-2">
            {template.supervisedBy && (
              <span>Reports to: <strong>{template.supervisedBy}</strong></span>
            )}
            {template.supervises && template.supervises.length > 0 && (
              <span>Supervises: <strong>{template.supervises.join(", ")}</strong></span>
            )}
            <span>FTE: <strong>{template.ftePct}%</strong></span>
          </div>

          <div className="flex gap-3 text-xs">
            <div className="border rounded p-2 text-center flex-1">
              <p className="font-bold text-emerald-700 dark:text-emerald-400">${(template.hourlyRange.low * 2080).toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Annual Low</p>
            </div>
            <div className="border rounded p-2 text-center flex-1 bg-emerald-50 dark:bg-emerald-950/20">
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                ${(((template.hourlyRange.low + template.hourlyRange.high) / 2) * 2080).toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">Annual Median</p>
            </div>
            <div className="border rounded p-2 text-center flex-1">
              <p className="font-bold text-emerald-700 dark:text-emerald-400">${(template.hourlyRange.high * 2080).toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Annual High</p>
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function PositionTemplateLibrary() {
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(
    isDemoMode ? "group-home" : null
  );
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

  const templates = useMemo(() => {
    if (!selectedProvider) return [];
    let list = getPositionTemplates(selectedProvider);
    if (filterCategory) list = list.filter(t => t.category === filterCategory);
    return list;
  }, [selectedProvider, filterCategory]);

  const categories = useMemo(() => {
    if (!selectedProvider) return [];
    const all = getPositionTemplates(selectedProvider);
    return [...new Set(all.map(t => t.category))];
  }, [selectedProvider]);

  const providerConfig = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider] : null;

  const ttsScript = selectedProvider
    ? `The Position Template Library shows ${templates.length} pre-built job templates for ${providerConfig?.shortLabel} agencies. Each template includes the job title, responsibilities, requirements, certifications, pay ranges, and reporting structure. You can copy any template to your clipboard or export all positions as a PDF.`
    : `Select a provider type to see pre-built position templates with job descriptions, requirements, certifications, and pay ranges specific to your agency type.`;

  const handleExportPDF = () => {
    if (!selectedProvider || !providerConfig) return;
    const rows = templates.map(t => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;font-weight:500;">${t.title}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${PAY_GRADE_LABELS[t.payGrade].label}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">$${t.hourlyRange.low.toFixed(2)}–$${t.hourlyRange.high.toFixed(2)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${t.requirements[0] || ""}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${t.certifications.join(", ") || "None"}</td>
      </tr>
    `).join("");

    const html = `<html><head><title>Position Templates - ${providerConfig.shortLabel}</title>
      <style>body{font-family:'Segoe UI',Arial,sans-serif;padding:30px;color:#333;max-width:900px;margin:0 auto;}
      ${getPDFHeaderStyles()}
      table{width:100%;border-collapse:collapse;margin:15px 0;}
      th{padding:10px 8px;text-align:left;background:${PDF_BRANDING.primaryColor};color:white;font-size:9pt;}
      </style></head><body>
      ${getPDFHeader(`${providerConfig.shortLabel} Position Templates`, `${templates.length} position templates`)}
      <table><thead><tr><th>Title</th><th>Grade</th><th>Hourly Range</th><th>Min. Education</th><th>Certifications</th></tr></thead><tbody>${rows}</tbody></table>
      ${getPDFFooter()}</body></html>`;

    openPrintableContent(html, { title: `Position Templates - ${providerConfig.shortLabel}` });
    toast.success("PDF opened for print");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-violet-600" />
              <CardTitle className="text-base">Position Template Library</CardTitle>
              {isDemoMode && <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>}
            </div>
            <div className="flex items-center gap-1">
              <TTSButton text={ttsScript} label="Listen" />
              {templates.length > 0 && (
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleExportPDF}>
                  <FileDown className="h-3 w-3" /> PDF
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <p className="text-sm text-muted-foreground mb-3">
            Pre-built job templates with descriptions, requirements, certifications, and pay ranges for every role in your agency.
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {SERVICE_PROVIDER_IDS.map((id) => {
              const cfg = PROVIDER_TYPE_CONFIG[id];
              const isSelected = selectedProvider === id;
              return (
                <button
                  key={id}
                  onClick={() => { setSelectedProvider(id); setFilterCategory(null); }}
                  className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                    isSelected
                      ? `${cfg.bgColor} ${cfg.borderColor} ${cfg.color} font-semibold shadow-sm`
                      : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {cfg.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Category filter */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              <button
                onClick={() => setFilterCategory(null)}
                className={`text-[10px] px-2 py-1 rounded-full border transition-all ${
                  !filterCategory ? "bg-foreground text-background font-semibold" : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                All ({getPositionTemplates(selectedProvider!).length})
              </button>
              {categories.map(cat => {
                const info = CATEGORY_LABELS[cat];
                const count = getPositionTemplates(selectedProvider!).filter(t => t.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                    className={`text-[10px] px-2 py-1 rounded-full border transition-all ${
                      filterCategory === cat ? `${info.color} font-semibold` : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template List */}
      {templates.length > 0 && selectedProvider ? (
        <Accordion type="multiple" className="space-y-0">
          {templates.map(template => (
            <TemplateCard key={template.id} template={template} providerType={selectedProvider} />
          ))}
        </Accordion>
      ) : selectedProvider ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Users className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No templates match the current filter</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Briefcase className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Select a provider type to view position templates</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
