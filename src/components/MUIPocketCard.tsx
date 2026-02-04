import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  Clock,
  Phone,
  Printer,
  Download,
  CreditCard,
  Heart,
  Shield,
  Users,
  XCircle,
  AlertCircle,
  FileText,
  Building2,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const MUI_QUICK_REF = [
  { name: "Death", deadline: "4 hours", severity: "critical", icon: Heart },
  { name: "Exploitation", deadline: "4 hours", severity: "critical", icon: AlertTriangle },
  { name: "Misappropriation", deadline: "4 hours", severity: "critical", icon: XCircle },
  { name: "Neglect", deadline: "4 hours", severity: "critical", icon: Users },
  { name: "Physical Abuse", deadline: "4 hours", severity: "critical", icon: AlertCircle },
  { name: "Sexual Abuse", deadline: "4 hours", severity: "critical", icon: Shield },
  { name: "Verbal Abuse", deadline: "4 hours", severity: "high", icon: AlertTriangle },
  { name: "Significant Injury", deadline: "24 hours", severity: "high", icon: Heart },
  { name: "Law Enforcement", deadline: "3 days", severity: "medium", icon: Shield },
  { name: "Missing Individual", deadline: "Immediate", severity: "critical", icon: Users },
  { name: "Rights Violation", deadline: "3 days", severity: "medium", icon: FileText },
  { name: "Unapproved Behavior Support", deadline: "3 days", severity: "high", icon: AlertTriangle },
];

const UI_QUICK_REF = [
  { name: "Medication Error", deadline: "5 days", icon: AlertCircle },
  { name: "Minor Injury", deadline: "5 days", icon: Heart },
  { name: "Behavioral Incident", deadline: "5 days", icon: Users },
  { name: "Property Damage", deadline: "5 days", icon: Building2 },
  { name: "Peer-to-Peer Altercation", deadline: "5 days", icon: Users },
];

const HOTLINES = [
  { name: "DODD MUI Hotline", phone: "1-866-313-6733", available: "24/7" },
  { name: "Adult Protective Services", phone: "1-855-644-6277", available: "24/7" },
  { name: "Emergency", phone: "911", available: "24/7" },
];

export function MUIPocketCard() {
  const [dialogOpen, setDialogOpen] = useState(false);

  const printCard = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>MUI/UI Pocket Reference Card</title>
          <style>
            @page { size: 4in 6in; margin: 0.25in; }
            body { 
              font-family: Arial, sans-serif; 
              font-size: 9px; 
              line-height: 1.3;
              padding: 0;
              margin: 0;
            }
            .card { 
              border: 2px solid #1a365d; 
              border-radius: 8px; 
              padding: 8px;
              height: calc(6in - 0.5in - 16px);
              box-sizing: border-box;
            }
            h1 { 
              color: #1a365d; 
              font-size: 14px; 
              margin: 0 0 6px 0;
              text-align: center;
              border-bottom: 2px solid #e53e3e;
              padding-bottom: 4px;
            }
            h2 { 
              font-size: 10px; 
              color: #e53e3e; 
              margin: 6px 0 4px 0;
              background: #fff5f5;
              padding: 2px 4px;
              border-radius: 3px;
            }
            h3 {
              font-size: 10px;
              color: #3182ce;
              margin: 6px 0 4px 0;
              background: #ebf8ff;
              padding: 2px 4px;
              border-radius: 3px;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              font-size: 8px;
            }
            td { 
              padding: 2px 4px; 
              border-bottom: 1px solid #e2e8f0;
            }
            .critical { color: #e53e3e; font-weight: bold; }
            .high { color: #dd6b20; font-weight: bold; }
            .medium { color: #d69e2e; }
            .hotline { 
              background: #1a365d; 
              color: white; 
              padding: 4px; 
              border-radius: 4px; 
              margin-top: 6px;
              font-size: 9px;
            }
            .hotline-item { display: flex; justify-content: space-between; padding: 2px 0; }
            .footer { 
              text-align: center; 
              font-size: 7px; 
              color: #718096;
              margin-top: 4px;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>⚠️ MUI/UI POCKET REFERENCE</h1>
            
            <h2>MAJOR UNUSUAL INCIDENTS (MUI)</h2>
            <table>
              <tbody>
                ${MUI_QUICK_REF.map(item => `
                  <tr>
                    <td style="width: 60%">${item.name}</td>
                    <td class="${item.severity}">${item.deadline}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            
            <h3>UNUSUAL INCIDENTS (UI)</h3>
            <table>
              <tbody>
                ${UI_QUICK_REF.map(item => `
                  <tr>
                    <td style="width: 60%">${item.name}</td>
                    <td>5 bus. days</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            
            <div class="hotline">
              <strong>📞 EMERGENCY CONTACTS</strong>
              ${HOTLINES.map(h => `
                <div class="hotline-item">
                  <span>${h.name}</span>
                  <span>${h.phone}</span>
                </div>
              `).join("")}
            </div>
            
            <div class="footer">
              OAC 5123-17-02 | Focused Driven Compliance | ${format(new Date(), "MM/yyyy")}
            </div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=400,height=600");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
      toast.success("Pocket card ready to print");
    } else {
      toast.error("Please allow popups to print the pocket card");
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive" className="text-[10px] h-5">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-500 text-[10px] h-5">High</Badge>;
      case "medium":
        return <Badge variant="secondary" className="text-[10px] h-5">Medium</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] h-5">Standard</Badge>;
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 text-xs sm:text-sm px-2 sm:px-4">
          <CreditCard className="h-4 w-4 flex-shrink-0" />
          <span className="hidden sm:inline">MUI Pocket Card</span>
          <span className="sm:hidden">Pocket Card</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            MUI/UI Pocket Reference Card
          </DialogTitle>
          <DialogDescription>
            Print this wallet-sized reference card for quick incident classification
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Print Button */}
          <div className="flex gap-2">
            <Button onClick={printCard} className="gap-2">
              <Printer className="h-4 w-4" />
              Print Pocket Card (4x6)
            </Button>
          </div>

          {/* Preview */}
          <Card className="border-2 border-destructive/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-center text-destructive flex items-center justify-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                MUI/UI Quick Reference
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* MUI Section */}
              <div>
                <h3 className="font-semibold text-sm text-destructive mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Major Unusual Incidents (MUI)
                </h3>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {MUI_QUICK_REF.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <div key={item.name} className="flex items-center justify-between p-1.5 bg-muted/50 rounded">
                        <span className="flex items-center gap-1">
                          <IconComponent className="h-3 w-3 text-muted-foreground" />
                          {item.name}
                        </span>
                        <span className={`font-semibold ${
                          item.severity === "critical" ? "text-destructive" :
                          item.severity === "high" ? "text-orange-500" : "text-yellow-600"
                        }`}>
                          {item.deadline}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* UI Section */}
              <div>
                <h3 className="font-semibold text-sm text-blue-600 mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Unusual Incidents (UI)
                </h3>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {UI_QUICK_REF.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <div key={item.name} className="flex items-center justify-between p-1.5 bg-blue-50 dark:bg-blue-950/30 rounded">
                        <span className="flex items-center gap-1">
                          <IconComponent className="h-3 w-3 text-muted-foreground" />
                          {item.name}
                        </span>
                        <span className="text-muted-foreground">{item.deadline}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Hotlines */}
              <div className="bg-primary text-primary-foreground rounded-lg p-3">
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Emergency Contacts
                </h3>
                <div className="space-y-1 text-xs">
                  {HOTLINES.map((hotline) => (
                    <div key={hotline.name} className="flex justify-between">
                      <span>{hotline.name}</span>
                      <span className="font-mono">{hotline.phone}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[10px] text-center text-muted-foreground">
                Reference: OAC 5123-17-02 | Focused Driven Compliance
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
