import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Loader2,
  BookOpen,
  GraduationCap,
  Eye,
} from "lucide-react";

const BUCKET = "coaching-handouts";

interface StorageFile {
  name: string;
  id: string;
  created_at: string;
  metadata: { size?: number; mimetype?: string } | null;
}

export function CoachingPDFManager() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState<string | null>(null);

  // Fetch coaching sessions
  const { data: sessions } = useQuery({
    queryKey: ["coaching-sessions-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coaching_sessions")
        .select("id, session_number, title, pdf_filename, program_id")
        .order("session_number");
      if (error) throw error;
      return data;
    },
  });

  // List files in bucket
  const { data: files, isLoading } = useQuery({
    queryKey: ["coaching-handout-files"],
    queryFn: async () => {
      const [handouts, guides] = await Promise.all([
        supabase.storage.from(BUCKET).list("handouts"),
        supabase.storage.from(BUCKET).list("guides"),
      ]);
      return {
        handouts: (handouts.data || []) as StorageFile[],
        guides: (guides.data || []) as StorageFile[],
      };
    },
  });

  const handleUpload = async (
    file: File,
    folder: "handouts" | "guides",
    sessionPdfFilename?: string
  ) => {
    const uploadKey = sessionPdfFilename || folder;
    setUploading(uploadKey);
    try {
      const path = folder === "handouts" && sessionPdfFilename
        ? `${folder}/${sessionPdfFilename}`
        : `${folder}/${file.name}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { upsert: true });

      if (error) throw error;
      toast.success(`Uploaded ${file.name}`);
      queryClient.invalidateQueries({ queryKey: ["coaching-handout-files"] });
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const handleDownload = async (path: string) => {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 300);
    if (error || !data?.signedUrl) {
      toast.error("Failed to generate download link");
      return;
    }
    window.open(data.signedUrl, "_blank");
  };

  const handleDelete = async (path: string) => {
    const { error } = await supabase.storage.from(BUCKET).remove([path]);
    if (error) {
      toast.error("Failed to delete file");
      return;
    }
    toast.success("File deleted");
    queryClient.invalidateQueries({ queryKey: ["coaching-handout-files"] });
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getUploadedFile = (folder: string, filename: string) =>
    folder === "handouts"
      ? files?.handouts.find((f) => f.name === filename)
      : files?.guides.find((f) => f.name === filename);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Coaching Training PDFs
        </CardTitle>
        <CardDescription>
          Upload training handouts for each session and your Instructor Coach Guide. Enrolled clients can download session handouts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Session Handouts */}
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
            <GraduationCap className="h-4 w-4" />
            Session Handouts
          </h3>
          <div className="space-y-2">
            {sessions?.map((session) => {
              const uploaded = session.pdf_filename
                ? getUploadedFile("handouts", session.pdf_filename)
                : null;
              return (
                <div
                  key={session.id}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      Session {session.session_number}: {session.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {session.pdf_filename || "No filename set"}
                    </p>
                  </div>

                  {uploaded ? (
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className="gap-1 text-xs">
                        <FileText className="h-3 w-3" /> Uploaded
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatSize(uploaded.metadata?.size)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          handleDownload(`handouts/${session.pdf_filename}`)
                        }
                        title="Preview/Download"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          handleDelete(`handouts/${session.pdf_filename}`)
                        }
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  ) : (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      Not uploaded
                    </Badge>
                  )}

                  <div>
                    <Input
                      type="file"
                      accept=".pdf,.docx"
                      className="hidden"
                      id={`upload-${session.id}`}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file && session.pdf_filename) {
                          handleUpload(file, "handouts", session.pdf_filename);
                        } else if (file) {
                          handleUpload(file, "handouts");
                        }
                        e.target.value = "";
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        document.getElementById(`upload-${session.id}`)?.click()
                      }
                      disabled={uploading === session.pdf_filename}
                    >
                      {uploading === session.pdf_filename ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {uploaded ? "Replace" : "Upload"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coach Guide */}
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
            <BookOpen className="h-4 w-4" />
            Instructor Coach Guide
          </h3>
          <div className="space-y-2">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {files?.guides.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                  >
                    <FileText className="h-5 w-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatSize(file.metadata?.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDownload(`guides/${file.name}`)}
                      title="Preview/Download"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(`guides/${file.name}`)}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ))}
                {(!files?.guides || files.guides.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-3">
                    No coach guide uploaded yet.
                  </p>
                )}
                <div>
                  <Input
                    type="file"
                    accept=".pdf,.docx"
                    className="hidden"
                    id="upload-coach-guide"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(file, "guides");
                      e.target.value = "";
                    }}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      document.getElementById("upload-coach-guide")?.click()
                    }
                    disabled={uploading === "guides"}
                  >
                    {uploading === "guides" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    Upload Coach Guide
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
