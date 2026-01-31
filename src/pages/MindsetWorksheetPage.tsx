import { useRef } from "react";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, Download, ArrowRight, CircleOff, TrendingUp } from "lucide-react";

const icantItems = [
  { letter: "I", word: "Inaction", prompt: "Where am I hesitating or waiting instead of acting?" },
  { letter: "C", word: "Cost Focus", prompt: "Am I focusing on what things cost instead of what they're worth?" },
  { letter: "A", word: "Authority Seeking", prompt: "Where am I waiting for permission instead of leading?" },
  { letter: "N", word: "Not Needed", prompt: "What help am I refusing that could move me forward?" },
  { letter: "T", word: "Trust Issues", prompt: "Where do I believe change is impossible?" },
];

const iwillItems = [
  { letter: "I", word: "Intention", prompt: "What direction am I choosing today?" },
  { letter: "W", word: "Worthiness", prompt: "How am I investing in growth because I deserve it?" },
  { letter: "I", word: "Integrity", prompt: "Are my actions aligned with my stated beliefs?" },
  { letter: "L", word: "Learning", prompt: "What feedback am I open to receiving?" },
  { letter: "L", word: "Leverage", prompt: "How am I using my strengths wisely?" },
];

export default function MindsetWorksheetPage() {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Layout>
      <PageSEOConfig page="mindsetWorksheet" />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header - Hidden on print */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 print:hidden">
          <div>
            <Badge className="mb-2 bg-accent text-accent-foreground">Printable Worksheet</Badge>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
              Mindset Transformation
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              From I CAN'T to I WILL - A self-reflection tool
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handlePrint} className="bg-gold text-navy hover:bg-gold/90">
              <Printer className="h-4 w-4 mr-2" />
              Print Worksheet
            </Button>
          </div>
        </div>

        {/* Printable Content */}
        <div ref={printRef} className="print:p-0">
          {/* Print Header */}
          <div className="hidden print:block mb-8 text-center border-b-2 border-navy pb-4">
            <h1 className="text-2xl font-bold">Focused Driven Compliance</h1>
            <h2 className="text-xl mt-2">Mindset Transformation Worksheet</h2>
            <p className="text-sm text-gray-600 mt-1">From I CAN'T to I WILL</p>
            <div className="mt-4 flex justify-between text-sm">
              <span>Name: _______________________</span>
              <span>Date: _______________________</span>
            </div>
          </div>

          {/* Section 1: The I CAN'T Cycle */}
          <Card className="mb-6 print:shadow-none print:border-2">
            <CardHeader className="bg-destructive/10 print:bg-gray-100">
              <CardTitle className="flex items-center gap-2 text-destructive print:text-black">
                <CircleOff className="h-5 w-5" />
                Part 1: Recognize Your I CAN'T Patterns
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-6 print:text-black">
                Reflect on each element of the I CAN'T cycle. Where does this show up in your leadership or daily work?
              </p>
              <div className="space-y-6">
                {icantItems.map((item, index) => (
                  <div key={index} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center print:bg-gray-200">
                        <span className="text-lg font-bold text-destructive print:text-black">{item.letter}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">{item.word}</h4>
                        <p className="text-sm text-muted-foreground print:text-gray-600">{item.prompt}</p>
                      </div>
                    </div>
                    <div className="ml-13 mt-3">
                      <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                      <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Arrow Transition */}
          <div className="flex justify-center my-6 print:my-8">
            <div className="flex items-center gap-4 px-6 py-3 bg-muted rounded-full print:bg-gray-100">
              <span className="text-destructive font-semibold print:text-black">I CAN'T</span>
              <ArrowRight className="h-6 w-6 text-gold print:text-black" />
              <span className="text-[hsl(var(--traffic-green))] font-semibold print:text-black">I WILL</span>
            </div>
          </div>

          {/* Section 2: The I WILL Framework */}
          <Card className="mb-6 print:shadow-none print:border-2">
            <CardHeader className="bg-[hsl(var(--traffic-green))]/10 print:bg-gray-100">
              <CardTitle className="flex items-center gap-2 text-[hsl(var(--traffic-green))] print:text-black">
                <TrendingUp className="h-5 w-5" />
                Part 2: Commit to Your I WILL Transformation
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-6 print:text-black">
                For each I WILL element, write a specific commitment or action you will take.
              </p>
              <div className="space-y-6">
                {iwillItems.map((item, index) => (
                  <div key={index} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center print:bg-gray-200">
                        <span className="text-lg font-bold text-[hsl(var(--traffic-green))] print:text-black">{item.letter}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">{item.word}</h4>
                        <p className="text-sm text-muted-foreground print:text-gray-600">{item.prompt}</p>
                      </div>
                    </div>
                    <div className="ml-13 mt-3">
                      <p className="text-sm font-medium mb-1">I WILL:</p>
                      <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                      <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Action Plan */}
          <Card className="mb-6 print:shadow-none print:border-2">
            <CardHeader className="bg-gold/10 print:bg-gray-100">
              <CardTitle className="text-navy print:text-black">
                Part 3: My 7-Day I WILL Action Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <p className="font-medium mb-2">My biggest I CAN'T pattern to address this week:</p>
                  <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                </div>
                <div>
                  <p className="font-medium mb-2">My primary I WILL commitment:</p>
                  <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                </div>
                <div>
                  <p className="font-medium mb-2">One small action I will take within 24 hours:</p>
                  <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                </div>
                <div>
                  <p className="font-medium mb-2">Who will hold me accountable:</p>
                  <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                </div>
                <div>
                  <p className="font-medium mb-2">How I will celebrate my progress:</p>
                  <div className="border-b border-dashed border-gray-300 h-8 print:h-12"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Daily Check-In */}
          <Card className="print:shadow-none print:border-2">
            <CardHeader className="bg-muted print:bg-gray-100">
              <CardTitle>Daily Mindset Check-In</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4">Day</th>
                      <th className="text-left py-2 pr-4">I CAN'T I noticed</th>
                      <th className="text-left py-2 pr-4">I WILL I practiced</th>
                      <th className="text-left py-2">Win of the day</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <tr key={day} className="border-b">
                        <td className="py-3 pr-4 font-medium">{day}</td>
                        <td className="py-3 pr-4">
                          <div className="border-b border-dashed border-gray-300 h-6 print:h-8 min-w-[120px]"></div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="border-b border-dashed border-gray-300 h-6 print:h-8 min-w-[120px]"></div>
                        </td>
                        <td className="py-3">
                          <div className="border-b border-dashed border-gray-300 h-6 print:h-8 min-w-[120px]"></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Print Footer */}
          <div className="hidden print:block mt-8 pt-4 border-t text-center text-sm text-gray-500">
            <p>© {new Date().getFullYear()} Compliance Compass App • www.focusdrivencompliance.com</p>
            <p className="mt-1">Part of the CoachLyman Family • We SERVE</p>
          </div>
        </div>

        {/* Print Styles */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #root {
              visibility: visible;
            }
            .print\\:hidden {
              display: none !important;
            }
            .print\\:block {
              display: block !important;
            }
            @page {
              margin: 0.5in;
              size: letter;
            }
          }
        `}</style>
      </div>
    </Layout>
  );
}
