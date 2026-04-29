import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { 
  UserPlus, 
  FileCheck, 
  GraduationCap, 
  ShieldCheck, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  Plus,
  Trash2,
  Paperclip,
  FileText,
  X,
  Eye,
  Sparkles,
  ExternalLink
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { supabase } from "@/integrations/supabase/client";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { useDemo } from "@/contexts/DemoContext";
import { demoStaffOnboarding, DemoNewHire } from "@/lib/demoDataSeeder";
import { DemoDataBadge, DemoDataIndicator } from "@/components/DemoDataBadge";
import { StaffOnboardingTTSInstructions } from "@/components/StaffOnboardingTTSInstructions";
import { PageTourHeader } from "@/components/PageTourHeader";

interface TaskAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
}

interface OnboardingTask {
  id: string;
  category: string;
  title: string;
  description: string;
  required: boolean;
  dueInDays: number;
  completed: boolean;
  completedDate?: string;
  attachments: TaskAttachment[];
  externalUrl?: string;
  externalLabel?: string;
}

interface NewHire {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  startDate: string;
  tasks: OnboardingTask[];
}

const defaultTasks: Omit<OnboardingTask, "id" | "completed" | "completedDate" | "attachments">[] = [
  // Pre-Hire Documentation
  { category: "documentation", title: "Background Check (BCI/FBI)", description: "Complete criminal background check through WebCheck", required: true, dueInDays: -7, externalUrl: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck", externalLabel: "Open Ohio AG WebCheck" },
  { category: "documentation", title: "Abuser Registry Check", description: "Verify against Ohio Abuser Registry (DODD)", required: true, dueInDays: -7, externalUrl: "https://dodd.ohio.gov/your-family/already-enrolled/abuser-registry-check", externalLabel: "Open DODD Abuser Registry" },
  { category: "documentation", title: "Driver's License Verification", description: "Copy of valid driver's license on file", required: true, dueInDays: 0 },
  { category: "documentation", title: "Auto Insurance Verification", description: "Proof of current auto insurance", required: true, dueInDays: 0 },
  { category: "documentation", title: "Physical/TB Test", description: "Health clearance documentation", required: true, dueInDays: 0 },
  { category: "documentation", title: "I-9 Employment Eligibility", description: "Complete I-9 form with proper documentation", required: true, dueInDays: 3 },
  { category: "documentation", title: "W-4 Tax Withholding", description: "Federal tax withholding form", required: true, dueInDays: 3 },
  
  // Mandatory Training
  { category: "training", title: "First Aid/CPR Certification", description: "Valid First Aid and CPR certification", required: true, dueInDays: 30 },
  { category: "training", title: "Medication Administration", description: "Complete medication administration training", required: true, dueInDays: 30 },
  { category: "training", title: "Individual Rights Training", description: "Training on individual rights and dignity", required: true, dueInDays: 14 },
  { category: "training", title: "Abuse/Neglect Prevention", description: "MUI/UI prevention and reporting training", required: true, dueInDays: 14 },
  { category: "training", title: "HIPAA Training", description: "Privacy and confidentiality training", required: true, dueInDays: 7 },
  { category: "training", title: "Person-Centered Planning", description: "Understanding ISPs and person-centered approaches", required: true, dueInDays: 30 },
  
  // Compliance Items
  { category: "compliance", title: "Policy Manual Review", description: "Review and sign acknowledgment of agency policies", required: true, dueInDays: 7 },
  { category: "compliance", title: "Emergency Procedures", description: "Review emergency protocols and evacuation procedures", required: true, dueInDays: 7 },
  { category: "compliance", title: "Incident Reporting Training", description: "Understanding MUI/UI reporting requirements", required: true, dueInDays: 14 },
  { category: "compliance", title: "Documentation Standards", description: "Training on proper documentation requirements", required: true, dueInDays: 14 },
  
  // Orientation
  { category: "orientation", title: "Agency Overview", description: "Mission, vision, and organizational structure", required: true, dueInDays: 1 },
  { category: "orientation", title: "Meet Supervisor", description: "Initial meeting with direct supervisor", required: true, dueInDays: 1 },
  { category: "orientation", title: "Workplace Safety Tour", description: "Review of safety equipment and protocols", required: true, dueInDays: 1 },
  { category: "orientation", title: "Individual Introductions", description: "Meet individuals they will be supporting", required: true, dueInDays: 7 },
];

export default function StaffOnboardingPage() {
  const { isDemoMode, demoDataCleared } = useDemo();
  const [savedNewHires, setSavedNewHires] = useLocalStorage<NewHire[]>("onboarding-new-hires", []);
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploadingTaskId, setUploadingTaskId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentUploadContext, setCurrentUploadContext] = useState<{ hireId: string; taskId: string } | null>(null);
  const [newHireForm, setNewHireForm] = useState({
    firstName: "",
    lastName: "",
    position: "",
    startDate: ""
  });

  // Use demo data when in demo mode and not cleared, otherwise use saved data
  const showDemoData = isDemoMode && !demoDataCleared;
  const newHires: NewHire[] = showDemoData ? (demoStaffOnboarding as NewHire[]) : savedNewHires;
  const setNewHires = showDemoData 
    ? () => toast({ title: "Demo Mode", description: "Changes are not saved in demo mode." })
    : setSavedNewHires;

  const addNewHire = () => {
    if (!newHireForm.firstName || !newHireForm.lastName || !newHireForm.startDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const newHire: NewHire = {
      id: crypto.randomUUID(),
      ...newHireForm,
      tasks: defaultTasks.map(task => ({
        ...task,
        id: crypto.randomUUID(),
        completed: false,
        attachments: []
      }))
    };

    setNewHires([...newHires, newHire]);
    setNewHireForm({ firstName: "", lastName: "", position: "", startDate: "" });
    setShowAddForm(false);
    toast({
      title: "New Hire Added",
      description: `${newHire.firstName} ${newHire.lastName} has been added to the onboarding workflow.`
    });
  };

  const toggleTask = (hireId: string, taskId: string) => {
    setNewHires(newHires.map(hire => {
      if (hire.id === hireId) {
        return {
          ...hire,
          tasks: hire.tasks.map(task => {
            if (task.id === taskId) {
              return {
                ...task,
                completed: !task.completed,
                completedDate: !task.completed ? new Date().toISOString() : undefined
              };
            }
            return task;
          })
        };
      }
      return hire;
    }));
  };

  const handleFileUpload = (hireId: string, taskId: string) => {
    setCurrentUploadContext({ hireId, taskId });
    fileInputRef.current?.click();
  };

  const processFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !currentUploadContext) return;

    const { hireId, taskId } = currentUploadContext;
    setUploadingTaskId(taskId);

    try {
      // For now, store files locally as base64 data URLs
      // In production, this would upload to Supabase Storage
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileUrl = e.target?.result as string;
        
        const attachment: TaskAttachment = {
          id: crypto.randomUUID(),
          fileName: file.name,
          fileUrl: fileUrl,
          uploadedAt: new Date().toISOString()
        };

        setNewHires(newHires.map(hire => {
          if (hire.id === hireId) {
            return {
              ...hire,
              tasks: hire.tasks.map(task => {
                if (task.id === taskId) {
                  return {
                    ...task,
                    attachments: [...task.attachments, attachment]
                  };
                }
                return task;
              })
            };
          }
          return hire;
        }));

        toast({
          title: "File Attached",
          description: `${file.name} has been attached to the task.`
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "There was an error uploading the file. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploadingTaskId(null);
      setCurrentUploadContext(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeAttachment = (hireId: string, taskId: string, attachmentId: string) => {
    setNewHires(newHires.map(hire => {
      if (hire.id === hireId) {
        return {
          ...hire,
          tasks: hire.tasks.map(task => {
            if (task.id === taskId) {
              return {
                ...task,
                attachments: task.attachments.filter(a => a.id !== attachmentId)
              };
            }
            return task;
          })
        };
      }
      return hire;
    }));
    toast({
      title: "Attachment Removed",
      description: "The file has been removed from the task."
    });
  };

  const viewAttachment = (attachment: TaskAttachment) => {
    // Open the file in a new tab
    const newWindow = window.open();
    if (newWindow) {
      if (attachment.fileUrl.startsWith('data:application/pdf') || attachment.fileName.endsWith('.pdf')) {
        newWindow.document.write(`<iframe src="${attachment.fileUrl}" width="100%" height="100%" style="border:none;"></iframe>`);
      } else if (attachment.fileUrl.startsWith('data:image')) {
        newWindow.document.write(`<img src="${attachment.fileUrl}" style="max-width:100%;" />`);
      } else {
        // For other file types, trigger a download
        const link = document.createElement('a');
        link.href = attachment.fileUrl;
        link.download = attachment.fileName;
        link.click();
      }
    }
  };

  const removeHire = (hireId: string) => {
    setNewHires(newHires.filter(h => h.id !== hireId));
    toast({
      title: "Staff Removed",
      description: "The staff member has been removed from onboarding."
    });
  };

  const getProgress = (tasks: OnboardingTask[]) => {
    const completed = tasks.filter(t => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  };

  const getTaskStatus = (task: OnboardingTask, startDate: string) => {
    if (task.completed) return "completed";
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + task.dueInDays);
    const today = new Date();
    if (today > dueDate) return "overdue";
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue <= 3) return "due-soon";
    return "pending";
  };

  const exportChecklist = (hire: NewHire) => {
    const content = generatePrintableChecklist(hire);
    openPrintableContent(content, {
      title: `Staff Onboarding Checklist - ${hire.firstName} ${hire.lastName}`,
      onError: (error) => {
        toast({
          title: "Export Failed",
          description: error,
          variant: "destructive"
        });
      }
    });
  };

  const categories = [
    { id: "documentation", label: "Documentation", icon: FileCheck },
    { id: "training", label: "Training", icon: GraduationCap },
    { id: "compliance", label: "Compliance", icon: ShieldCheck },
    { id: "orientation", label: "Orientation", icon: UserPlus }
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Navigation Header */}
        <PageTourHeader routePath="/onboarding" />
        
        {/* TTS Instructions for Demo Mode */}
        <StaffOnboardingTTSInstructions />
        
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={processFileUpload}
          className="hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
        />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground">Staff Onboarding</h1>
              {isDemoMode && <DemoDataBadge />}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Track new hire documentation and training
            </p>
          </div>
          <Button onClick={() => setShowAddForm(true)} className="gap-2" disabled={isDemoMode}>
            <Plus className="h-4 w-4" />
            Add New Hire
          </Button>
        </div>

        {/* Always-visible quick links to required Ohio background check sites */}
        <Card className="mb-6 border-rose-500/30 bg-rose-500/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-rose-500" />
              Required Pre-Hire Background Check Sites
            </CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-3">
            <a
              href="https://dodd.ohio.gov/your-family/already-enrolled/abuser-registry-check"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-3 rounded-lg border border-rose-500/30 bg-background hover:bg-rose-500/10 transition-colors"
            >
              <ExternalLink className="h-4 w-4 text-rose-500 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium text-sm text-foreground">DODD Abuser Registry Check</div>
                <div className="text-xs text-muted-foreground">Ohio Dept. of Developmental Disabilities — required before hire</div>
              </div>
            </a>
            <a
              href="https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-3 rounded-lg border border-rose-500/30 bg-background hover:bg-rose-500/10 transition-colors"
            >
              <ExternalLink className="h-4 w-4 text-rose-500 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium text-sm text-foreground">Ohio AG WebCheck (BCI/FBI)</div>
                <div className="text-xs text-muted-foreground">Background check vendor locator for criminal records</div>
              </div>
            </a>
          </CardContent>
        </Card>

        {/* Demo Data Indicator */}
        <DemoDataIndicator 
          show={isDemoMode}
          label="Viewing sample onboarding checklists"
          clearedLabel="Demo mode active — Load sample data to explore"
          className="mb-6"
        />

        {/* Demo Mode Info */}
        {showDemoData && (
          <Card className="mb-6 border-accent/50 bg-accent/5">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-accent" />
                <div>
                  <p className="font-medium text-foreground">Demo Mode Active</p>
                  <p className="text-sm text-muted-foreground">
                    Viewing sample staff onboarding data. {newHires.length} staff members shown with varied completion progress.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Add New Hire Form */}
        {showAddForm && (
          <Card className="mb-8 border-accent/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-accent" />
                Add New Staff Member
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={newHireForm.firstName}
                    onChange={(e) => setNewHireForm({ ...newHireForm, firstName: e.target.value })}
                    placeholder="John"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={newHireForm.lastName}
                    onChange={(e) => setNewHireForm({ ...newHireForm, lastName: e.target.value })}
                    placeholder="Smith"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={newHireForm.position}
                    onChange={(e) => setNewHireForm({ ...newHireForm, position: e.target.value })}
                    placeholder="Direct Support Professional"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={newHireForm.startDate}
                    onChange={(e) => setNewHireForm({ ...newHireForm, startDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={addNewHire}>Add Staff Member</Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* New Hires List */}
        {newHires.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <UserPlus className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Staff in Onboarding</h3>
              <p className="text-muted-foreground text-center max-w-md mb-4">
                Start tracking new hire compliance by adding your first staff member to the onboarding workflow.
              </p>
              <Button onClick={() => setShowAddForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add New Hire
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {newHires.map(hire => (
              <Card key={hire.id}>
                <CardHeader>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <CardTitle>{hire.firstName} {hire.lastName}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        {hire.position && <span>{hire.position}</span>}
                        <span>•</span>
                        <span>Start Date: {new Date(hire.startDate).toLocaleDateString()}</span>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                      <div className="flex items-center gap-2 sm:gap-4">
                        <div className="text-right">
                          <div className="text-xs sm:text-sm text-muted-foreground">Progress</div>
                          <div className="text-sm sm:text-base font-semibold text-foreground">{getProgress(hire.tasks)}%</div>
                        </div>
                        <Progress value={getProgress(hire.tasks)} className="w-20 sm:w-32" />
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="sm" onClick={() => exportChecklist(hire)} className="gap-1 h-8 px-2 sm:px-3">
                          <Download className="h-4 w-4 shrink-0" />
                          <span className="hidden sm:inline">Export</span>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => removeHire(hire.id)} className="h-8 w-8 p-0" disabled={isDemoMode}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="documentation">
                    <TabsList className="flex flex-wrap h-auto gap-1 w-full mb-4 sm:grid sm:grid-cols-4">
                      {categories.map(cat => (
                        <TabsTrigger key={cat.id} value={cat.id} className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                          <cat.icon className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
                          <span>{cat.label}</span>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    
                    {categories.map(cat => (
                      <TabsContent key={cat.id} value={cat.id}>
                        <div className="space-y-2">
                          {hire.tasks
                            .filter(task => task.category === cat.id)
                            .map(task => {
                              const status = getTaskStatus(task, hire.startDate);
                              return (
                                <div
                                  key={task.id}
                                  className={`p-3 rounded-lg border transition-colors ${
                                    status === "completed" ? "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30" :
                                    status === "overdue" ? "bg-[hsl(var(--traffic-red))]/10 border-[hsl(var(--traffic-red))]/30" :
                                    status === "due-soon" ? "bg-[hsl(var(--traffic-yellow))]/10 border-[hsl(var(--traffic-yellow))]/30" :
                                    "bg-card border-border"
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <Checkbox
                                      checked={task.completed}
                                      onCheckedChange={() => toggleTask(hire.id, task.id)}
                                    />
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`font-medium ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                          {task.title}
                                        </span>
                                        {task.required && (
                                          <Badge variant="outline" className="text-xs">Required</Badge>
                                        )}
                                        {status === "overdue" && (
                                          <Badge variant="destructive" className="text-xs gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            Overdue
                                          </Badge>
                                        )}
                                        {status === "due-soon" && (
                                          <Badge className="text-xs gap-1 bg-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow-foreground))]">
                                            <Clock className="h-3 w-3" />
                                            Due Soon
                                          </Badge>
                                        )}
                                        {task.attachments.length > 0 && (
                                          <Badge variant="secondary" className="text-xs gap-1">
                                            <Paperclip className="h-3 w-3" />
                                            {task.attachments.length} file{task.attachments.length > 1 ? 's' : ''}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-muted-foreground">{task.description}</p>
                                      {task.externalUrl && (
                                        <a
                                          href={task.externalUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-primary hover:underline"
                                        >
                                          <ExternalLink className="h-3 w-3" />
                                          {task.externalLabel ?? "Open site"}
                                        </a>
                                      )}
                                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        Due: {task.dueInDays <= 0 ? `${Math.abs(task.dueInDays)} days before start` : `${task.dueInDays} days after start`}
                                      </div>
                                      
                                      {/* Attachments */}
                                      {task.attachments.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                          {task.attachments.map(attachment => (
                                            <div 
                                              key={attachment.id}
                                              className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded text-xs"
                                            >
                                              <FileText className="h-3 w-3 text-muted-foreground" />
                                              <span className="truncate max-w-[150px]">{attachment.fileName}</span>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-5 w-5 p-0"
                                                onClick={() => viewAttachment(attachment)}
                                              >
                                                <Eye className="h-3 w-3" />
                                              </Button>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-5 w-5 p-0 text-destructive"
                                                onClick={() => removeAttachment(hire.id, task.id, attachment.id)}
                                              >
                                                <X className="h-3 w-3" />
                                              </Button>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() => handleFileUpload(hire.id, task.id)}
                                        disabled={uploadingTaskId === task.id}
                                      >
                                        <Paperclip className={`h-4 w-4 ${uploadingTaskId === task.id ? 'animate-pulse' : ''}`} />
                                      </Button>
                                      {task.completed && (
                                        <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function generatePrintableChecklist(hire: NewHire): string {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  const categories = [
    { id: "documentation", label: "Pre-Hire Documentation" },
    { id: "training", label: "Mandatory Training" },
    { id: "compliance", label: "Compliance Items" },
    { id: "orientation", label: "Orientation" }
  ];

  const tasksByCategory = categories.map(cat => ({
    ...cat,
    tasks: hire.tasks.filter(t => t.category === cat.id)
  }));

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Onboarding Checklist - ${hire.firstName} ${hire.lastName}</title>
      <style>
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1a365d; padding-bottom: 20px; }
        .header h1 { color: #1a365d; margin: 0; font-size: 24px; }
        .meta { color: #666; margin-top: 10px; font-size: 14px; }
        .category { margin: 20px 0; }
        .category h2 { color: #1a365d; font-size: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
        .task { display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .checkbox { width: 16px; height: 16px; border: 2px solid #cbd5e1; border-radius: 3px; flex-shrink: 0; margin-top: 2px; }
        .checkbox.completed { background: #22c55e; border-color: #22c55e; }
        .task-content { flex: 1; }
        .task-title { font-weight: 500; }
        .task-desc { font-size: 12px; color: #666; }
        .required { font-size: 10px; color: #ef4444; margin-left: 4px; }
        .attachments { font-size: 11px; color: #3b82f6; margin-top: 4px; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Staff Onboarding Checklist</h1>
        <div class="meta">
          <strong>${hire.firstName} ${hire.lastName}</strong><br>
          ${hire.position ? `Position: ${hire.position}<br>` : ''}
          Start Date: ${new Date(hire.startDate).toLocaleDateString()}<br>
          Generated: ${date}
        </div>
      </div>
      
      ${tasksByCategory.map(cat => `
        <div class="category">
          <h2>${cat.label}</h2>
          ${cat.tasks.map(task => `
            <div class="task">
              <div class="checkbox ${task.completed ? 'completed' : ''}"></div>
              <div class="task-content">
                <div class="task-title">
                  ${task.title}
                  ${task.required ? '<span class="required">*Required</span>' : ''}
                </div>
                <div class="task-desc">${task.description}</div>
                ${task.attachments.length > 0 ? `
                  <div class="attachments">
                    📎 Attachments: ${task.attachments.map(a => a.fileName).join(', ')}
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `).join('')}
      
      <div class="footer">
        <p>Focused Driven Compliance Advisors | www.focuseddrivencompliance.com</p>
      </div>
    </body>
    </html>
  `;
}
