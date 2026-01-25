import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Download, Printer } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { gamePlanPhases } from "@/data/gamePlanContent";
import { format, addDays, subDays, startOfWeek, endOfWeek, eachWeekOfInterval } from "date-fns";
import { useSiteVisitDate } from "@/hooks/useSiteVisitDate";

interface WeekData {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  daysRemaining: { start: number; end: number };
  phase: typeof gamePlanPhases[0] | null;
  keyActivities: string[];
}

export function CountdownCalendarPDF() {
  const { siteVisitDate } = useSiteVisitDate();
  const [isOpen, setIsOpen] = useState(false);

  const generateWeeks = (): WeekData[] => {
    if (!siteVisitDate) return [];

    const startDate = subDays(siteVisitDate, 90);
    const weeks: WeekData[] = [];
    
    const weekIntervals = eachWeekOfInterval(
      { start: startDate, end: siteVisitDate },
      { weekStartsOn: 0 }
    );

    weekIntervals.forEach((weekStart, index) => {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 0 });
      const adjustedEnd = weekEnd > siteVisitDate ? siteVisitDate : weekEnd;
      
      const daysToVisitStart = Math.ceil((siteVisitDate.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24));
      const daysToVisitEnd = Math.ceil((siteVisitDate.getTime() - adjustedEnd.getTime()) / (1000 * 60 * 60 * 24));
      
      // Find the phase for this week
      const phase = gamePlanPhases.find(p => 
        daysToVisitStart <= p.daysStart && daysToVisitEnd >= p.daysEnd
      ) || gamePlanPhases.find(p => 
        daysToVisitStart >= p.daysEnd && daysToVisitStart <= p.daysStart
      );

      // Get key activities from the phase
      const keyActivities: string[] = [];
      if (phase) {
        phase.modules.forEach(module => {
          if (keyActivities.length < 4) {
            const requiredTasks = module.tasks.filter(t => t.isRequired).slice(0, 2);
            const taskTitles = requiredTasks.length > 0 
              ? requiredTasks.map(t => t.title)
              : module.tasks.slice(0, 1).map(t => t.title);
            keyActivities.push(...taskTitles);
          }
        });
      }

      weeks.push({
        weekNumber: index + 1,
        startDate: weekStart,
        endDate: adjustedEnd,
        daysRemaining: { start: daysToVisitStart, end: daysToVisitEnd },
        phase,
        keyActivities: keyActivities.slice(0, 4),
      });
    });

    return weeks;
  };

  const weeks = generateWeeks();

  const handlePrint = () => {
    const printContent = document.getElementById("countdown-calendar-content");
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>90-Day Countdown Calendar</title>
          <style>
            @page { size: letter portrait; margin: 0.5in; }
            * { box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              font-size: 11px; 
              line-height: 1.4;
              color: #1a1a1a;
              margin: 0;
              padding: 0;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
              padding-bottom: 10px;
              border-bottom: 2px solid #3b82f6;
            }
            .header h1 {
              font-size: 24px;
              margin: 0 0 5px 0;
              color: #1e3a8a;
            }
            .header p {
              font-size: 12px;
              color: #666;
              margin: 0;
            }
            .visit-date {
              font-size: 14px;
              font-weight: bold;
              color: #dc2626;
              margin-top: 5px;
            }
            .calendar-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 10px;
            }
            .week-card {
              border: 1px solid #e5e7eb;
              border-radius: 6px;
              padding: 10px;
              page-break-inside: avoid;
            }
            .week-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
              padding-bottom: 5px;
              border-bottom: 1px solid #e5e7eb;
            }
            .week-number {
              font-weight: bold;
              font-size: 12px;
            }
            .days-badge {
              background: #dbeafe;
              color: #1e40af;
              padding: 2px 8px;
              border-radius: 10px;
              font-size: 10px;
              font-weight: 600;
            }
            .days-badge.urgent {
              background: #fee2e2;
              color: #991b1b;
            }
            .days-badge.warning {
              background: #fef3c7;
              color: #92400e;
            }
            .date-range {
              font-size: 10px;
              color: #666;
              margin-bottom: 5px;
            }
            .phase-badge {
              display: inline-block;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
              font-weight: 600;
              margin-bottom: 8px;
            }
            .phase-1 { background: #f1f5f9; color: #475569; }
            .phase-2 { background: #dbeafe; color: #1e40af; }
            .phase-3 { background: #f3e8ff; color: #7c3aed; }
            .phase-4 { background: #fef3c7; color: #92400e; }
            .phase-5 { background: #ffedd5; color: #c2410c; }
            .phase-6 { background: #fee2e2; color: #991b1b; }
            .phase-7 { background: #dcfce7; color: #166534; }
            .phase-8 { background: #d1fae5; color: #065f46; }
            .activities {
              margin: 0;
              padding-left: 15px;
            }
            .activities li {
              margin-bottom: 3px;
              font-size: 10px;
            }
            .checkbox {
              display: inline-block;
              width: 10px;
              height: 10px;
              border: 1px solid #999;
              margin-right: 5px;
              vertical-align: middle;
            }
            .footer {
              margin-top: 20px;
              padding-top: 10px;
              border-top: 1px solid #e5e7eb;
              text-align: center;
              font-size: 10px;
              color: #666;
            }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getUrgencyClass = (daysRemaining: number) => {
    if (daysRemaining <= 7) return "urgent";
    if (daysRemaining <= 30) return "warning";
    return "";
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30 hover:from-amber-500/20 hover:to-orange-500/20 text-amber-600 dark:text-amber-400"
        >
          <Calendar className="h-4 w-4" />
          90-Day Calendar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            90-Day Countdown Calendar
          </DialogTitle>
        </DialogHeader>

        <div className="flex justify-end gap-2 mb-4">
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print Calendar
          </Button>
        </div>

        <div id="countdown-calendar-content">
          <div className="header">
            <h1>90-Day Site Visit Countdown Calendar</h1>
            <p>Weekly Activity Planner & Progress Tracker</p>
            {siteVisitDate && (
              <p className="visit-date">
                Site Visit: {format(siteVisitDate, "MMMM d, yyyy")}
              </p>
            )}
          </div>

          {!siteVisitDate ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Please set your site visit date on the Site Prep page to generate your countdown calendar.</p>
            </div>
          ) : (
            <div className="calendar-grid">
              {weeks.map((week) => (
                <div key={week.weekNumber} className="week-card">
                  <div className="week-header">
                    <span className="week-number">Week {week.weekNumber}</span>
                    <span className={`days-badge ${getUrgencyClass(week.daysRemaining.end)}`}>
                      {week.daysRemaining.end === 0 
                        ? "Visit Day!" 
                        : week.daysRemaining.end < 0 
                          ? "Post-Visit" 
                          : `${week.daysRemaining.end}-${week.daysRemaining.start} days`}
                    </span>
                  </div>
                  <div className="date-range">
                    {format(week.startDate, "MMM d")} - {format(week.endDate, "MMM d, yyyy")}
                  </div>
                  {week.phase && (
                    <span className={`phase-badge phase-${week.phase.phase}`}>
                      Phase {week.phase.phase}: {week.phase.title}
                    </span>
                  )}
                  {week.keyActivities.length > 0 && (
                    <ul className="activities">
                      {week.keyActivities.map((activity, idx) => (
                        <li key={idx}>
                          <span className="checkbox"></span>
                          {activity}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="footer">
            <p>Generated by Compliance Compass • FocusDrivenCompliance.com</p>
            <p>Print this calendar and check off activities as you complete them!</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
