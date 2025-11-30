import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Calendar, Target, Heart, Lightbulb, Award } from "lucide-react";
import { format } from "date-fns";
import html2canvas from "html2canvas";
import { toast } from "@/hooks/use-toast";

interface JournalEntry {
  id: string;
  date: string;
  type: "leadership" | "staff";
  icantReflection: string;
  iwillCommitment: string;
  gratitude: string;
  todaysFocus: string;
  wins: string;
  challenges: string;
  tomorrowIntention: string;
}

interface JournalPDFExportProps {
  entries: JournalEntry[];
  type: "leadership" | "staff";
}

export function JournalPDFExport({ entries, type }: JournalPDFExportProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const filteredEntries = entries.filter(e => e.type === type).slice(0, 10);

  const handleExport = async () => {
    if (!contentRef.current) return;

    try {
      toast({
        title: "Generating PDF...",
        description: "Please wait while we create your journal export.",
      });

      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      // Create download link
      const link = document.createElement("a");
      link.download = `transformation-journal-${type}-${format(new Date(), "yyyy-MM-dd")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast({
        title: "Export Complete",
        description: "Your journal has been exported successfully.",
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error exporting your journal.",
        variant: "destructive",
      });
    }
  };

  // Calculate summary stats
  const stats = {
    total: filteredEntries.length,
    withIWill: filteredEntries.filter(e => e.iwillCommitment.trim()).length,
    withWins: filteredEntries.filter(e => e.wins.trim()).length,
    withGratitude: filteredEntries.filter(e => e.gratitude.trim()).length,
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          Export PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-gold" />
            Export {type === "leadership" ? "Leadership" : "Staff"} Journal
          </DialogTitle>
          <DialogDescription>
            Preview and download your transformation journal entries
          </DialogDescription>
        </DialogHeader>

        {/* Export Preview */}
        <div 
          ref={contentRef}
          className="bg-white text-gray-900 p-8 rounded-lg"
          style={{ minWidth: "600px" }}
        >
          {/* Header */}
          <div className="text-center mb-8 border-b-2 border-gold pb-6">
            <h1 className="text-2xl font-bold text-navy mb-2">
              Transformation Journal
            </h1>
            <p className="text-gray-600">
              {type === "leadership" ? "Leadership" : "Staff"} Reflections
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Generated {format(new Date(), "MMMM d, yyyy")}
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-navy">{stats.total}</p>
              <p className="text-xs text-gray-500">Entries</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Target className="h-5 w-5 text-green-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-navy">{stats.withIWill}</p>
              <p className="text-xs text-gray-500">I WILL</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Award className="h-5 w-5 text-yellow-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-navy">{stats.withWins}</p>
              <p className="text-xs text-gray-500">With Wins</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Heart className="h-5 w-5 text-pink-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-navy">{stats.withGratitude}</p>
              <p className="text-xs text-gray-500">Gratitude</p>
            </div>
          </div>

          {/* Entries */}
          <div className="space-y-6">
            {filteredEntries.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No entries to export. Start journaling to see your reflections here.
              </p>
            ) : (
              filteredEntries.map((entry, index) => (
                <div 
                  key={entry.id} 
                  className="border border-gray-200 rounded-lg p-4"
                  style={{ breakInside: "avoid" }}
                >
                  <div className="flex items-center justify-between mb-3 border-b pb-2">
                    <span className="text-sm font-semibold text-navy">
                      {format(new Date(entry.date), "EEEE, MMMM d, yyyy")}
                    </span>
                    <Badge 
                      variant="outline" 
                      className="text-xs"
                      style={{ 
                        backgroundColor: type === "leadership" ? "#f7f1e3" : "#e8f4f8",
                        color: type === "leadership" ? "#8b6914" : "#1e5f74"
                      }}
                    >
                      {type === "leadership" ? "Leadership" : "Staff"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {entry.icantReflection && (
                      <div className="bg-red-50 p-2 rounded">
                        <p className="font-medium text-red-700 text-xs mb-1">I CAN'T Reflection</p>
                        <p className="text-gray-700">{entry.icantReflection}</p>
                      </div>
                    )}

                    {entry.iwillCommitment && (
                      <div className="bg-green-50 p-2 rounded">
                        <p className="font-medium text-green-700 text-xs mb-1">I WILL Commitment</p>
                        <p className="text-gray-700">{entry.iwillCommitment}</p>
                      </div>
                    )}

                    {entry.gratitude && (
                      <div className="bg-pink-50 p-2 rounded">
                        <p className="font-medium text-pink-700 text-xs mb-1">Gratitude</p>
                        <p className="text-gray-700">{entry.gratitude}</p>
                      </div>
                    )}

                    {entry.wins && (
                      <div className="bg-yellow-50 p-2 rounded">
                        <p className="font-medium text-yellow-700 text-xs mb-1">Wins</p>
                        <p className="text-gray-700">{entry.wins}</p>
                      </div>
                    )}

                    {entry.challenges && (
                      <div className="bg-orange-50 p-2 rounded">
                        <p className="font-medium text-orange-700 text-xs mb-1">Challenges</p>
                        <p className="text-gray-700">{entry.challenges}</p>
                      </div>
                    )}

                    {entry.tomorrowIntention && (
                      <div className="bg-blue-50 p-2 rounded">
                        <p className="font-medium text-blue-700 text-xs mb-1">Tomorrow's Intention</p>
                        <p className="text-gray-700">{entry.tomorrowIntention}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-400">
              FDC Compliance App • Transformation Journal Export
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-4">
          <Button onClick={handleExport} className="bg-gold text-navy hover:bg-gold/90 gap-2">
            <Download className="h-4 w-4" />
            Download Export
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
