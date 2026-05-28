import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Stethoscope,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Save,
  FileText,
  Users,
  Heart,
  Activity,
  Brain,
  Home,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


interface OASISAssessment {
  id: string;
  patientName: string;
  mrn: string;
  assessmentType: string;
  startDate: string;
  status: "in-progress" | "completed" | "submitted" | "returned";
  completionPercent: number;
  clinician: string;
  dueDate: string;
}

const OASIS_SECTIONS = [
  { id: "m0010", name: "Patient Tracking", items: 12, icon: Users, description: "Demographics, referral info, payment sources" },
  { id: "m1000", name: "Clinical Record Items", items: 18, icon: ClipboardList, description: "Diagnoses, allergies, current medications" },
  { id: "m1020", name: "Functional Status", items: 24, icon: Activity, description: "ADLs, IADLs, mobility, sensory status" },
  { id: "m1300", name: "Cognitive/Behavioral", items: 15, icon: Brain, description: "Cognitive functioning, behavioral symptoms, psychiatric diagnoses" },
  { id: "m1600", name: "Skin Conditions", items: 8, icon: Heart, description: "Pressure ulcers, stasis ulcers, surgical wounds" },
  { id: "m2000", name: "Care Management", items: 10, icon: Home, description: "Therapy needs, care plan, discharge plans" },
  { id: "ggsoc", name: "GG Functional Abilities (SOC)", items: 20, icon: TrendingUp, description: "Self-care, mobility, cognitive performance at SOC" },
  { id: "ggdc", name: "GG Functional Abilities (DC)", items: 20, icon: TrendingUp, description: "Self-care, mobility scores at discharge" },
];

const DEMO_ASSESSMENTS: OASISAssessment[] = [
  { id: "oa-1", patientName: "Eleanor Thompson", mrn: "MRN-10234", assessmentType: "Start of Care (SOC)", startDate: "2026-03-20", status: "in-progress", completionPercent: 65, clinician: "Dr. Sarah Mills, RN", dueDate: "2026-03-27" },
  { id: "oa-2", patientName: "Robert Henderson", mrn: "MRN-10235", assessmentType: "Resumption of Care (ROC)", startDate: "2026-03-18", status: "completed", completionPercent: 100, clinician: "Janet Clark, PT", dueDate: "2026-03-25" },
  { id: "oa-3", patientName: "Margaret Wilson", mrn: "MRN-10236", assessmentType: "Recertification", startDate: "2026-03-15", status: "submitted", completionPercent: 100, clinician: "Dr. Sarah Mills, RN", dueDate: "2026-03-22" },
  { id: "oa-4", patientName: "James Fitzgerald", mrn: "MRN-10237", assessmentType: "Discharge", startDate: "2026-03-22", status: "in-progress", completionPercent: 30, clinician: "Mike Torres, OT", dueDate: "2026-03-29" },
  { id: "oa-5", patientName: "Dorothy Adams", mrn: "MRN-10238", assessmentType: "Start of Care (SOC)", startDate: "2026-03-24", status: "in-progress", completionPercent: 15, clinician: "Dr. Sarah Mills, RN", dueDate: "2026-03-31" },
];

const statusColors: Record<string, string> = {
  "in-progress": "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  completed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  submitted: "bg-green-500/10 text-green-700 dark:text-green-400",
  returned: "bg-destructive/10 text-destructive",
};

const QUALITY_MEASURES = [
  { measure: "Timely Initiation of Care", score: 94, target: 90, trend: "up" },
  { measure: "Improvement in Ambulation", score: 72, target: 75, trend: "up" },
  { measure: "Improvement in Bathing", score: 68, target: 70, trend: "down" },
  { measure: "Improvement in Bed Transferring", score: 78, target: 75, trend: "up" },
  { measure: "Acute Care Hospitalization", score: 15, target: 18, trend: "down" },
  { measure: "Discharged to Community", score: 82, target: 80, trend: "up" },
  { measure: "Improvement in Dyspnea", score: 65, target: 68, trend: "up" },
  { measure: "Improvement in Pain", score: 71, target: 72, trend: "stable" },
];

export default function OASISClinicalPage() {
  const { liveMode } = useLiveMode("livedemo:oasis-clinical");
  const [assessments, setAssessments] = useState<OASISAssessment[]>(DEMO_ASSESSMENTS);
  const [activeSection, setActiveSection] = useState("m0010");

  const inProgressCount = assessments.filter(a => a.status === "in-progress").length;
  const overdueCount = assessments.filter(a => a.status === "in-progress" && new Date(a.dueDate) < new Date()).length;
  const avgCompletion = Math.round(assessments.reduce((s, a) => s + a.completionPercent, 0) / assessments.length);

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:oasis-clinical" />
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-primary" />
            OASIS-E1 Clinical Documentation
          </h1>
          <p className="text-muted-foreground mt-1">
            Medicare-certified home health assessment and quality reporting
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-amber-50 dark:bg-amber-900/20">
            {inProgressCount} In Progress
          </Badge>
          {overdueCount > 0 && (
            <Badge variant="destructive">{overdueCount} Overdue</Badge>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <ClipboardList className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{assessments.length}</p><p className="text-xs text-muted-foreground">Total Assessments</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <Clock className="h-6 w-6 text-amber-500" />
          <div><p className="text-xl font-bold">{inProgressCount}</p><p className="text-xs text-muted-foreground">In Progress</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{avgCompletion}%</p><p className="text-xs text-muted-foreground">Avg Completion</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-green-500" />
          <div><p className="text-xl font-bold">{assessments.filter(a => a.status === "submitted").length}</p><p className="text-xs text-muted-foreground">Submitted to CMS</p></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="assessments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="sections">OASIS-E1 Sections</TabsTrigger>
          <TabsTrigger value="quality">Quality Measures</TabsTrigger>
          <TabsTrigger value="submission">CMS Submission</TabsTrigger>
        </TabsList>

        <TabsContent value="assessments">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active OASIS Assessments</CardTitle>
              <CardDescription>Track and complete patient assessments for Medicare reporting</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>MRN</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Clinician</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assessments.map(assessment => (
                    <TableRow key={assessment.id}>
                      <TableCell className="font-medium">{assessment.patientName}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{assessment.mrn}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{assessment.assessmentType}</Badge></TableCell>
                      <TableCell className="text-sm">{assessment.clinician}</TableCell>
                      <TableCell className={`text-sm ${new Date(assessment.dueDate) < new Date() ? "text-destructive font-medium" : ""}`}>
                        {assessment.dueDate}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={assessment.completionPercent} className="w-20 h-2" />
                          <span className="text-xs">{assessment.completionPercent}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[assessment.status] + " text-[10px]"}>
                          {assessment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => toast.info("Opening assessment editor...")}>
                          <FileText className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sections">
          <div className="grid md:grid-cols-2 gap-4">
            {OASIS_SECTIONS.map(section => {
              const Icon = section.icon;
              return (
                <Card key={section.id} className={activeSection === section.id ? "border-primary" : ""}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-primary" />
                        {section.name}
                      </span>
                      <Badge variant="outline" className="text-[10px]">{section.items} items</Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">{section.id.toUpperCase()} • {section.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" className="w-full" onClick={() => {
                      setActiveSection(section.id);
                      toast.info(`Opening ${section.name} section editor`);
                    }}>
                      <ClipboardList className="h-3 w-3 mr-1" />Open Section
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="quality">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">OASIS Quality Measures (HHQRP)</CardTitle>
              <CardDescription>Home Health Quality Reporting Program performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {QUALITY_MEASURES.map(qm => {
                  const isMet = qm.measure.includes("Hospitalization") ? qm.score <= qm.target : qm.score >= qm.target;
                  return (
                    <div key={qm.measure} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium">{qm.measure}</p>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${isMet ? "text-green-600" : "text-amber-600"}`}>
                              {qm.score}%
                            </span>
                            <span className="text-xs text-muted-foreground">/ {qm.target}%</span>
                            {qm.trend === "up" && <TrendingUp className="h-3 w-3 text-green-500" />}
                            {qm.trend === "down" && <TrendingUp className="h-3 w-3 text-destructive rotate-180" />}
                          </div>
                        </div>
                        <Progress value={qm.score} className="h-2" />
                      </div>
                      {isMet ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submission">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">CMS Submission Dashboard</CardTitle>
              <CardDescription>Track OASIS data submissions to CMS via the QIES ASAP system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-green-50/50 dark:bg-green-900/10">
                  <CardContent className="pt-4 text-center">
                    <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">23</p>
                    <p className="text-xs text-muted-foreground">Accepted This Month</p>
                  </CardContent>
                </Card>
                <Card className="bg-amber-50/50 dark:bg-amber-900/10">
                  <CardContent className="pt-4 text-center">
                    <Clock className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">5</p>
                    <p className="text-xs text-muted-foreground">Pending Validation</p>
                  </CardContent>
                </Card>
                <Card className="bg-destructive/5">
                  <CardContent className="pt-4 text-center">
                    <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
                    <p className="text-2xl font-bold">1</p>
                    <p className="text-xs text-muted-foreground">Fatal Errors</p>
                  </CardContent>
                </Card>
              </div>

              <div className="p-4 rounded-lg border bg-muted/30">
                <h4 className="font-medium text-sm mb-2">Submission Requirements</h4>
                <ul className="space-y-1 text-sm text-foreground">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" />SOC assessments: Within 5 days of admission</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" />Recertification: Within last 5 days of certification period</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" />Discharge: Within 2 days of discharge</li>
                  <li className="flex items-center gap-2"><AlertTriangle className="h-3 w-3 text-amber-500" />Transfer: Within 2 days of transfer to inpatient</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" />All assessments transmitted within 30 days</li>
                </ul>
              </div>

              <Button className="w-full" onClick={() => toast.success("OASIS batch submitted to QIES ASAP")}>
                <FileText className="h-4 w-4 mr-2" />Submit Batch to CMS
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
