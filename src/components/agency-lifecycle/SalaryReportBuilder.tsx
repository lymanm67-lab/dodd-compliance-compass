import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line
} from "recharts";
import {
  FileDown, Printer, BarChart3, PieChart as PieChartIcon,
  TrendingUp, Save, X, DollarSign, Users, Award
} from "lucide-react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";

interface SalaryResult {
  role_title: string;
  hourly_low: number;
  hourly_median: number;
  hourly_high: number;
  annual_low: number;
  annual_median: number;
  annual_high: number;
  experience_level?: string;
  education_requirement?: string;
  certifications?: string[];
  skills?: string[];
  confidence_score: number;
  source_details: string;
}

interface SalaryReportBuilderProps {
  results: SalaryResult[];
  providerType: ServiceProviderTypeId;
  scannedAt: string | null;
  onClose: () => void;
}

const CHART_COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#06b6d4"];

export function SalaryReportBuilder({ results, providerType, scannedAt, onClose }: SalaryReportBuilderProps) {
  const [reportTitle, setReportTitle] = useState(`${PROVIDER_TYPE_CONFIG[providerType].shortLabel} Salary Intelligence Report`);
  const [activeChart, setActiveChart] = useState("bar");

  const config = PROVIDER_TYPE_CONFIG[providerType];

  // Stats
  const stats = useMemo(() => {
    if (!results.length) return null;
    const medians = results.map(r => r.hourly_median).filter(Boolean);
    const annuals = results.map(r => r.annual_median).filter(Boolean);
    const confidences = results.map(r => r.confidence_score).filter(Boolean);
    return {
      avgHourly: medians.reduce((a, b) => a + b, 0) / medians.length,
      minHourly: Math.min(...medians),
      maxHourly: Math.max(...medians),
      avgAnnual: annuals.reduce((a, b) => a + b, 0) / annuals.length,
      totalRoles: results.length,
      avgConfidence: confidences.reduce((a, b) => a + b, 0) / confidences.length,
      paySpread: Math.max(...medians) - Math.min(...medians),
    };
  }, [results]);

  // Chart data
  const barData = useMemo(() =>
    results.map(r => ({
      name: r.role_title.length > 15 ? r.role_title.substring(0, 14) + "…" : r.role_title,
      fullName: r.role_title,
      Low: r.hourly_low,
      Median: r.hourly_median,
      High: r.hourly_high,
    })),
    [results]
  );

  const pieData = useMemo(() =>
    results.map(r => ({
      name: r.role_title,
      value: r.annual_median || 0,
    })),
    [results]
  );

  const radarData = useMemo(() =>
    results.map(r => ({
      role: r.role_title.length > 12 ? r.role_title.substring(0, 11) + "…" : r.role_title,
      wage: r.hourly_median,
      confidence: r.confidence_score * r.hourly_median,
    })),
    [results]
  );

  const rangeData = useMemo(() =>
    results.map(r => ({
      name: r.role_title.length > 15 ? r.role_title.substring(0, 14) + "…" : r.role_title,
      low: r.hourly_low,
      median: r.hourly_median,
      high: r.hourly_high,
      spread: r.hourly_high - r.hourly_low,
    })),
    [results]
  );

  // PDF export
  const handleExportPDF = () => {
    const chartRows = results.map(r => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 500;">${r.role_title}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: #666;">$${r.hourly_low?.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; font-weight: 700; color: ${PDF_BRANDING.primaryColor};">$${r.hourly_median?.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: #666;">$${r.hourly_high?.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${r.annual_median?.toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${r.education_requirement || "—"}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">
          <span style="padding: 2px 6px; border-radius: 4px; font-size: 9px; background: ${r.confidence_score >= 0.8 ? "#dcfce7" : r.confidence_score >= 0.5 ? "#fef3c7" : "#fee2e2"}; color: ${r.confidence_score >= 0.8 ? "#166534" : r.confidence_score >= 0.5 ? "#92400e" : "#991b1b"};">
            ${r.confidence_score >= 0.8 ? "High" : r.confidence_score >= 0.5 ? "Medium" : "Low"}
          </span>
        </td>
      </tr>
    `).join("");

    // Build inline bar chart using CSS
    const inlineBarChart = results.map(r => {
      const maxWage = stats?.maxHourly || 50;
      const widthPct = ((r.hourly_median / maxWage) * 100).toFixed(0);
      return `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span style="width: 140px; font-size: 9px; text-align: right; flex-shrink: 0;">${r.role_title}</span>
          <div style="flex: 1; background: #f3f4f6; border-radius: 4px; height: 18px; position: relative;">
            <div style="width: ${widthPct}%; background: linear-gradient(90deg, ${PDF_BRANDING.primaryColor}, ${PDF_BRANDING.accentColor}); height: 100%; border-radius: 4px; display: flex; align-items: center; justify-content: flex-end; padding-right: 6px;">
              <span style="font-size: 8px; color: white; font-weight: 600;">$${r.hourly_median?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const htmlContent = `
      <html>
        <head>
          <title>${reportTitle}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #333; max-width: 1000px; margin: 0 auto; }
            ${getPDFHeaderStyles()}
            .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
            .stat-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; text-align: center; }
            .stat-value { font-size: 20pt; font-weight: 700; color: ${PDF_BRANDING.primaryColor}; }
            .stat-label { font-size: 9pt; color: #666; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th { padding: 10px 8px; text-align: left; background: ${PDF_BRANDING.primaryColor}; color: white; font-size: 9pt; font-weight: 600; }
            th:not(:first-child) { text-align: right; }
            th:last-child { text-align: center; }
            .section-title { font-size: 13pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 25px 0 10px; border-bottom: 2px solid ${PDF_BRANDING.accentColor}; padding-bottom: 5px; }
            .chart-section { margin: 20px 0; padding: 15px; border: 1px solid #e5e7eb; border-radius: 8px; }
            .source-note { font-size: 8pt; color: #999; margin-top: 20px; padding: 10px; background: #f9fafb; border-radius: 6px; }
            .certs-list { font-size: 8px; color: #666; }
            @media print { body { padding: 15px; } .stats-grid { grid-template-columns: repeat(4, 1fr); } }
          </style>
        </head>
        <body>
          ${getPDFHeader(reportTitle, `${config.label} • Ohio Market Data`)}

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">${results.length}</div>
              <div class="stat-label">Roles Analyzed</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">$${stats?.avgHourly?.toFixed(2)}</div>
              <div class="stat-label">Avg Median Hourly</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">$${stats?.avgAnnual?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
              <div class="stat-label">Avg Annual Salary</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${((stats?.avgConfidence || 0) * 100).toFixed(0)}%</div>
              <div class="stat-label">Avg Confidence</div>
            </div>
          </div>

          <div class="section-title">Hourly Wage Comparison</div>
          <div class="chart-section">
            ${inlineBarChart}
          </div>

          <div class="section-title">Detailed Salary Data</div>
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th style="text-align: right;">Hourly Low</th>
                <th style="text-align: right;">Hourly Median</th>
                <th style="text-align: right;">Hourly High</th>
                <th style="text-align: right;">Annual Median</th>
                <th style="text-align: center;">Education</th>
                <th style="text-align: center;">Confidence</th>
              </tr>
            </thead>
            <tbody>
              ${chartRows}
            </tbody>
          </table>

          <div class="section-title">Certifications & Skills by Role</div>
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th style="text-align: left;">Certifications</th>
                <th style="text-align: left;">Key Skills</th>
              </tr>
            </thead>
            <tbody>
              ${results.map(r => `
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 500; vertical-align: top;">${r.role_title}</td>
                  <td style="padding: 8px; border-bottom: 1px solid #eee; vertical-align: top;">
                    <span class="certs-list">${(r.certifications || []).join(", ") || "—"}</span>
                  </td>
                  <td style="padding: 8px; border-bottom: 1px solid #eee; vertical-align: top;">
                    <span class="certs-list">${(r.skills || []).join(", ") || "—"}</span>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>

          <div class="source-note">
            <strong>Data Sources:</strong> Bureau of Labor Statistics (OES, QCEW), Indeed job postings, Glassdoor salary reports, Ohio JFS labor market data, and community submissions. 
            Confidence scores reflect data availability and source agreement.
            ${scannedAt ? `<br/>Last scanned: ${new Date(scannedAt).toLocaleDateString()}` : ""}
          </div>

          ${getPDFFooter()}
        </body>
      </html>
    `;

    openPrintableContent(htmlContent, {
      title: reportTitle,
      onError: (error) => toast.error(`Export failed: ${error}`),
    });
    toast.success("Report opened for print/PDF");
  };

  // Save to localStorage
  const handleSave = () => {
    const saved = {
      title: reportTitle,
      providerType,
      results,
      scannedAt,
      savedAt: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem("salary-reports") || "[]");
    existing.push(saved);
    localStorage.setItem("salary-reports", JSON.stringify(existing));
    toast.success("Report saved locally");
  };

  if (!stats) return null;

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="py-3 px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <BarChart3 className="h-4 w-4 text-primary shrink-0" />
            <Input
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="h-7 text-sm font-semibold border-none shadow-none p-0 focus-visible:ring-0"
            />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleSave}>
              <Save className="h-3 w-3" /> Save
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleExportPDF}>
              <FileDown className="h-3 w-3" /> <span className="hidden sm:inline">PDF</span>
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleExportPDF}>
              <Printer className="h-3 w-3" /> <span className="hidden sm:inline">Print</span>
            </Button>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={onClose}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="border rounded-lg p-2.5 text-center">
            <Users className="h-4 w-4 text-muted-foreground mx-auto mb-1" />
            <p className="text-lg font-bold">{stats.totalRoles}</p>
            <p className="text-[10px] text-muted-foreground">Roles Analyzed</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <DollarSign className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
            <p className="text-lg font-bold">${stats.avgHourly.toFixed(2)}</p>
            <p className="text-[10px] text-muted-foreground">Avg Median/hr</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <TrendingUp className="h-4 w-4 text-blue-600 mx-auto mb-1" />
            <p className="text-lg font-bold">${stats.avgAnnual.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
            <p className="text-[10px] text-muted-foreground">Avg Annual</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <Award className="h-4 w-4 text-amber-600 mx-auto mb-1" />
            <p className="text-lg font-bold">{(stats.avgConfidence * 100).toFixed(0)}%</p>
            <p className="text-[10px] text-muted-foreground">Confidence</p>
          </div>
        </div>

        {/* Chart Tabs */}
        <Tabs value={activeChart} onValueChange={setActiveChart}>
          <TabsList className="h-8">
            <TabsTrigger value="bar" className="text-xs h-7 gap-1">
              <BarChart3 className="h-3 w-3" /> Range
            </TabsTrigger>
            <TabsTrigger value="comparison" className="text-xs h-7 gap-1">
              <TrendingUp className="h-3 w-3" /> Compare
            </TabsTrigger>
            <TabsTrigger value="pie" className="text-xs h-7 gap-1">
              <PieChartIcon className="h-3 w-3" /> Distribution
            </TabsTrigger>
            <TabsTrigger value="radar" className="text-xs h-7 gap-1">
              <Award className="h-3 w-3" /> Radar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bar" className="mt-3">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(value: number) => [`$${value.toFixed(2)}`, ""]}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Low" fill="#94a3b8" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Median" fill="#22c55e" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="High" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="mt-3">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rangeData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, ""]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="low" stroke="#94a3b8" strokeWidth={1.5} dot={{ r: 3 }} name="Low" />
                  <Line type="monotone" dataKey="median" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 4 }} name="Median" />
                  <Line type="monotone" dataKey="high" stroke="#3b82f6" strokeWidth={1.5} dot={{ r: 3 }} name="High" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="pie" className="mt-3">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name.length > 10 ? name.substring(0, 9) + "…" : name}: $${(value / 1000).toFixed(0)}k`}
                    labelLine={{ strokeWidth: 1 }}
                    dataKey="value"
                  >
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, "Annual Median"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="radar" className="mt-3">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="role" tick={{ fontSize: 9 }} />
                  <PolarRadiusAxis tick={{ fontSize: 9 }} />
                  <Radar name="Hourly Wage" dataKey="wage" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>

        {/* Pay Spread Insight */}
        <div className="bg-muted/30 rounded-lg p-3">
          <p className="text-xs font-medium mb-1">Pay Spread Analysis</p>
          <p className="text-xs text-muted-foreground">
            Across {stats.totalRoles} {config.shortLabel} roles, hourly medians range from{" "}
            <strong>${stats.minHourly.toFixed(2)}</strong> to <strong>${stats.maxHourly.toFixed(2)}</strong> — 
            a spread of <strong>${stats.paySpread.toFixed(2)}/hr</strong>.
            {stats.paySpread > 15 && " This wide spread suggests significant wage variation across specializations."}
            {stats.paySpread <= 5 && " This narrow spread indicates relatively uniform wages across roles."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
