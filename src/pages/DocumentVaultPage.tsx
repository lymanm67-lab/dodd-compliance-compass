import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo, demoDocuments } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { toast } from "@/hooks/use-toast";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import {
  FileText,
  FolderOpen,
  Upload,
  Trash2,
  Download,
  Search,
  Plus,
  Shield,
  AlertCircle,
  GraduationCap,
  ClipboardList,
  File,
  Volume2,
  RefreshCw,
  Sparkles,
  Award,
  BookOpen,
  BadgeCheck,
  Briefcase,
  BarChart3,
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";
import { DocumentVaultTTSInstructions } from "@/components/DocumentVaultTTSInstructions";
import { PageTourHeader } from "@/components/PageTourHeader";
import { cn } from "@/lib/utils";
import { MessageSquare, Zap } from "lucide-react";
import { AIAssistant } from "@/components/AIAssistant";
import { HIPAAAcknowledgmentCard } from "@/components/documents/HIPAAAcknowledgmentCard";
import { format, parseISO, isPast, differenceInDays } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Document {
  id: string;
  title: string;
  category: "policy" | "poc" | "certificate" | "monitoring" | "contract" | "degree" | "transcript" | "license" | "proposal" | "report" | "other";
  fileName: string;
  fileSize: number;
  description?: string;
  expirationDate?: string;
  createdAt: string;
  updatedAt: string;
}

const categoryConfig = {
  policy: { label: "Policies", icon: Shield, color: "bg-blue-500" },
  poc: { label: "Plans of Correction", icon: AlertCircle, color: "bg-orange-500" },
  certificate: { label: "Certifications", icon: GraduationCap, color: "bg-green-500" },
  monitoring: { label: "Monitoring Forms", icon: ClipboardList, color: "bg-purple-500" },
  contract: { label: "Contracts", icon: FileText, color: "bg-teal-500" },
  degree: { label: "Degrees & Diplomas", icon: Award, color: "bg-amber-500" },
  transcript: { label: "Transcripts & CEUs", icon: BookOpen, color: "bg-indigo-500" },
  license: { label: "Licenses & Credentials", icon: BadgeCheck, color: "bg-cyan-500" },
  proposal: { label: "Proposals & Scopes", icon: Briefcase, color: "bg-rose-500" },
  report: { label: "Reports & Assessments", icon: BarChart3, color: "bg-emerald-500" },
  other: { label: "Other Documents", icon: File, color: "bg-gray-500" },
};

export default function DocumentVaultPage() {
  const [storedDocuments, setStoredDocuments] = useLocalStorage<Document[]>("documentVault", []);
  const { isDemoMode, demoDataCleared } = useDemo();
  const { settings } = useDemoSettings();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [assessmentCount, setAssessmentCount] = useState(0);
  
  // Fetch completed assessments count from database
  useEffect(() => {
    if (!user?.id) return;
    const fetchAssessmentCount = async () => {
      const [ops, snapshots] = await Promise.all([
        supabase.from("operations_assessment_results").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("snapshot_results").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);
      setAssessmentCount((ops.count ?? 0) + (snapshots.count ?? 0));
    };
    fetchAssessmentCount();
  }, [user?.id]);

  // Use demo data if in demo mode and not cleared
  const showDemoData = isDemoMode && settings.showDocuments && !demoDataCleared;
  const documents = showDemoData ? demoDocuments : storedDocuments;
  const setDocuments = showDemoData 
    ? () => toast({ title: "Demo Mode", description: "Changes are not saved in demo mode." })
    : setStoredDocuments;
  
  const [uploadForm, setUploadForm] = useState({
    title: "",
    category: "" as Document["category"] | "",
    description: "",
    expirationDate: "",
    file: null as File | null,
  });

  const filteredDocs = useMemo(() => {
    return documents
      .filter(doc => {
        if (activeTab !== "all" && doc.category !== activeTab) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          return (
            doc.title.toLowerCase().includes(term) ||
            doc.description?.toLowerCase().includes(term) ||
            doc.fileName.toLowerCase().includes(term)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [documents, searchTerm, activeTab]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: documents.length + assessmentCount };
    Object.keys(categoryConfig).forEach(cat => {
      counts[cat] = documents.filter(d => d.category === cat).length;
    });
    counts.report = (counts.report || 0) + assessmentCount;
    return counts;
  }, [documents, assessmentCount]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 10MB",
          variant: "destructive",
        });
        return;
      }
      setUploadForm(prev => ({ ...prev, file, title: prev.title || file.name.replace(/\.[^/.]+$/, "") }));
    }
  };

  const handleUpload = () => {
    if (!uploadForm.title || !uploadForm.category || !uploadForm.file) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const newDoc: Document = {
      id: crypto.randomUUID(),
      title: uploadForm.title,
      category: uploadForm.category,
      fileName: uploadForm.file.name,
      fileSize: uploadForm.file.size,
      description: uploadForm.description,
      expirationDate: uploadForm.expirationDate || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDocuments(prev => [newDoc, ...prev]);
    setShowUpload(false);
    setUploadForm({ title: "", category: "", description: "", expirationDate: "", file: null });
    toast({ title: "Document uploaded", description: "Your document has been saved to the vault." });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this document?")) {
      setDocuments(prev => prev.filter(d => d.id !== id));
      toast({ title: "Document deleted" });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

const getExpirationStatus = (date?: string) => {
    if (!date) return null;
    const expDate = parseISO(date);
    if (isPast(expDate)) return { label: "Expired", color: "text-traffic-red bg-traffic-red/10", urgent: true };
    const days = differenceInDays(expDate, new Date());
    if (days <= 30) return { label: `${days}d left`, color: "text-traffic-yellow bg-traffic-yellow/10", urgent: days <= 7 };
    return { label: "Valid", color: "text-traffic-green bg-traffic-green/10", urgent: false };
  };

  return (
    <Layout>
      <PageSEOConfig page="documents" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl pb-20">
          {/* Back Button and Show Me How */}
          <PageTourHeader routePath="/documents" />
          
          {/* TTS Instructions for Demo Mode */}
          <DocumentVaultTTSInstructions />

          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample documents across 5 categories with expired, expiring, and valid files"
            className="mb-6"
          />
          
          {/* Demo Mode Notice */}
          {isDemoMode && settings.showDocuments && (
            <Card className="mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Demo Mode Active:</strong> Viewing 17 sample documents 
                      across 5 categories with expired, expiring, and valid documents.
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => toast({ title: "Demo data refreshed", description: "Document timestamps recalculated." })}
                    className="border-primary/30 hover:bg-primary/10"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Refresh
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 text-center sm:text-left">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground flex items-center justify-center sm:justify-start gap-2">
                <FolderOpen className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
                Document Vault
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage compliance documents
              </p>
            </div>
            <Button data-tour="doc-upload" onClick={() => setShowUpload(true)} className="bg-purple-600 text-white hover:bg-purple-700">
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </div>

          {/* Upgrade CTA for cloud storage */}
          <InPageUpgradeCTA
            requiredTier="growth"
            featureName="Cloud Document Storage"
            featureDescription="Store documents securely in the cloud with unlimited storage and automatic backups"
            variant="banner"
            className="mb-6"
          />

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-navy/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">More than file storage:</strong> Missing or outdated documents 
                are citation magnets. This vault helps you track what you have, what's expiring, and what's missing — 
                so you're never scrambling during a survey.
              </p>
            </CardContent>
          </Card>


          {/* FLO AI Prompts Section */}
          <Card className="mb-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="py-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">Ask FLO</span>
                <span className="text-sm text-muted-foreground">— Focused Leadership Outcomes</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 overflow-hidden">
                {[
                  "What documents do I need for a DODD survey?",
                  "How long should I keep training certificates?",
                  "What's required in a policy manual?",
                  "Help me organize my compliance documents",
                ].map((prompt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="gap-1.5 bg-background/80 hover:bg-primary/10 border-primary/30 max-w-full justify-start"
                    onClick={() => {
                      // Dispatch custom event to open AI assistant with this prompt
                      window.dispatchEvent(new CustomEvent('openAIAssistant', { detail: { prompt } }));
                    }}
                  >
                    <Zap className="h-3 w-3 text-gold flex-shrink-0" />
                    <span className="truncate">{prompt}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Category Stats */}
          <div data-tour="doc-categories" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {Object.entries(categoryConfig).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <Card
                  key={key}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    activeTab === key && "ring-2 ring-gold"
                  )}
                  onClick={() => setActiveTab(key)}
                >
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", config.color)}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{categoryCounts[key]}</p>
                      <p className="text-xs text-muted-foreground">{config.label}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {/* HIPAA Acknowledgment as 12th card */}
            <HIPAAAcknowledgmentCard />
          </div>

          {/* Search */}
          <div data-tour="doc-search" className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4 flex-wrap h-auto">
              <TabsTrigger value="all">All ({categoryCounts.all})</TabsTrigger>
              {Object.entries(categoryConfig).map(([key, config]) => (
                <TabsTrigger key={key} value={key}>
                  {config.label} ({categoryCounts[key]})
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab}>
              <Card>
                <CardContent className="p-4">
                  {filteredDocs.length > 0 ? (
                    <div className="space-y-3">
                      {filteredDocs.map(doc => {
                        const config = categoryConfig[doc.category];
                        const Icon = config.icon;
                        const expStatus = getExpirationStatus(doc.expirationDate);

                        return (
                          <div
                            key={doc.id}
                            className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                          >
                            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", config.color)}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <p className="font-medium">{doc.title}</p>
                                <Badge variant="secondary">{config.label}</Badge>
                                {expStatus && (
                                  <Badge 
                                    variant="outline" 
                                    className={cn(
                                      expStatus.color,
                                      expStatus.urgent && "animate-blink-urgent"
                                    )}
                                  >
                                    {expStatus.label}
                                  </Badge>
                                )}
                              </div>
                              {doc.description && (
                                <p className="text-sm text-muted-foreground line-clamp-1">{doc.description}</p>
                              )}
                              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                <span>{doc.fileName}</span>
                                <span>{formatFileSize(doc.fileSize)}</span>
                                <span>Added {format(parseISO(doc.createdAt), "MMM d, yyyy")}</span>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              {doc.description && (
                                <TextToSpeech 
                                  text={`${doc.title}. ${doc.description}`} 
                                  className="h-8 w-8"
                                />
                              )}
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(doc.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground mb-4">
                        {searchTerm || activeTab !== "all"
                          ? "No documents match your search"
                          : "No documents uploaded yet"}
                      </p>
                      <Button variant="outline" onClick={() => setShowUpload(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Upload Your First Document
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Upload Dialog */}
          <Dialog open={showUpload} onOpenChange={setShowUpload}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Document</DialogTitle>
                <DialogDescription>
                  Add a document to your compliance vault
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div className="space-y-2">
                  <Label>File *</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    {uploadForm.file ? (
                      <div>
                        <FileText className="h-8 w-8 mx-auto mb-2 text-navy" />
                        <p className="font-medium">{uploadForm.file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(uploadForm.file.size)}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2"
                          onClick={() => setUploadForm(prev => ({ ...prev, file: null }))}
                        >
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Click to select a file (max 10MB)
                        </p>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileSelect}
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Document title"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select
                    value={uploadForm.category}
                    onValueChange={(v) => setUploadForm(prev => ({ ...prev, category: v as Document["category"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Optional description..."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Expiration Date (if applicable)</Label>
                  <Input
                    type="date"
                    value={uploadForm.expirationDate}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, expirationDate: e.target.value }))}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowUpload(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!uploadForm.title || !uploadForm.category || !uploadForm.file}
                  className="bg-purple-600 text-white hover:bg-purple-700"
                >
                  Upload Document
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* AI Assistant */}
      <AIAssistant />
    </Layout>
  );
}
