import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { 
  FileText, 
  Download, 
  Printer, 
  Eye,
  LayoutDashboard,
  ClipboardCheck,
  CheckSquare,
  GraduationCap,
  Award,
  Calendar,
  BookOpen,
  Users,
  FileBarChart,
  Target,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Map,
  Play,
  Sparkles,
  Presentation,
  ChevronRight,
  Check
} from "lucide-react";
import { toast } from "sonner";
import { DemoQuickTour } from "@/components/DemoQuickTour";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

// Import color screenshots
import dashboardColorImg from "@/assets/guide/dashboard-color.png";
import snapshotColorImg from "@/assets/guide/snapshot-color.png";
import siteprepColorImg from "@/assets/guide/siteprep-color.png";
import trainingColorImg from "@/assets/guide/training-color.png";
import certificationColorImg from "@/assets/guide/certification-color.png";
import calendarColorImg from "@/assets/guide/calendar-color.png";

// Import export utilities
import { downloadPresentation, openPresentation, type SlideContent } from "@/lib/pptxExportUtils";

// Animation variants
const contentVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 }
  }
};

interface GuideSection {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ReactNode;
  image: string;
  link: string;
  videoId?: string;
  videoTitle?: string;
  steps: string[];
  tips: string[];
  workflow: string;
}

const guideSections: GuideSection[] = [
  {
    id: "dashboard",
    title: "Command Dashboard",
    shortTitle: "Dashboard",
    description: "Your central hub for monitoring compliance status, upcoming deadlines, and quick access to all tools.",
    icon: <LayoutDashboard className="h-5 w-5" />,
    image: dashboardColorImg,
    link: "/dashboard",
    videoId: "LZ4v_iL-MT8",
    videoTitle: "DODD Compliance Made Easy - Platform Overview",
    workflow: "Monitor & Review",
    steps: [
      "View your overall compliance risk level at a glance",
      "Check the Review Countdown timer for upcoming inspections",
      "Monitor Site Prep and Training status cards",
      "Access Quick Actions to navigate to specific tools",
      "Review recent activity logs"
    ],
    tips: [
      "Check the dashboard daily to stay on top of deadlines",
      "Use the AI Assistant for instant compliance guidance",
      "Export your compliance snapshot as PDF for records"
    ]
  },
  {
    id: "snapshot",
    title: "Compliance Snapshot Assessment",
    shortTitle: "Snapshot",
    description: "A comprehensive self-assessment tool that evaluates your facility across 5 key compliance domains using our SCALE methodology.",
    icon: <ClipboardCheck className="h-5 w-5" />,
    image: snapshotColorImg,
    link: "/snapshot",
    videoId: "MTep43ZIr4A",
    videoTitle: "Avoid 5 Costly Errors - Compliance Assessment Guide",
    workflow: "Assess & Plan",
    steps: [
      "Click 'Start Free Snapshot' to begin your assessment",
      "Answer questions for each SCALE domain (Structure, Compliance, Accountability, Leadership, Excellence)",
      "Use the progress bar to track completion across all 20 questions",
      "Navigate between sections using the domain tabs",
      "Submit to receive your personalized compliance report with recommendations"
    ],
    tips: [
      "Answer honestly for the most accurate compliance score",
      "Complete all 5 domains for a comprehensive SCALE report",
      "Retake periodically to track improvement over time",
      "Use the 'Listen to Instructions' feature for audio guidance"
    ]
  },
  {
    id: "siteprep",
    title: "Site Prep Checklist",
    shortTitle: "Site Prep",
    description: "A detailed checklist to ensure your facility is ready for regulatory inspections and reviews.",
    icon: <CheckSquare className="h-5 w-5" />,
    image: siteprepColorImg,
    link: "/site-prep",
    videoId: "L8UzD6vmgpY",
    videoTitle: "The Surprising Truth About Recordkeeping",
    workflow: "Prepare & Execute",
    steps: [
      "Review each category (Prepare, Plan, Train, Certify, Success)",
      "Click on items to cycle through statuses",
      "Update status: Not Started → In Progress → Done",
      "Track overall progress with the percentage indicator",
      "Export checklist as PDF before inspections"
    ],
    tips: [
      "Start preparations at least 2 weeks before reviews",
      "Use the gear icon to assign staff and add due dates",
      "Use the notes feature for item-specific details"
    ]
  },
  {
    id: "training",
    title: "Training Video Library",
    shortTitle: "Training",
    description: "Watch required and recommended training videos for DODD compliance.",
    icon: <GraduationCap className="h-5 w-5" />,
    image: trainingColorImg,
    link: "/videos",
    videoId: "EMdua1YGqxw",
    videoTitle: "Unlock the Secrets of DODD Service Planning",
    workflow: "Learn & Develop",
    steps: [
      "Browse videos by category using filter tabs",
      "Search for specific training topics",
      "Click on a video to start watching",
      "Track your progress with the completion indicators",
      "Mark videos as completed when finished"
    ],
    tips: [
      "Complete required training videos first",
      "Use the search to find specific compliance topics",
      "Review videos periodically for refresher training"
    ]
  },
  {
    id: "certifications",
    title: "Certification Tracker",
    shortTitle: "Certifications",
    description: "Manage staff certifications, track expiration dates, and ensure continuous compliance.",
    icon: <Award className="h-5 w-5" />,
    image: certificationColorImg,
    link: "/certifications",
    videoId: "L9rRrv-Whog",
    videoTitle: "Breaking Down DODD Personnel & Policy Rules",
    workflow: "Track & Maintain",
    steps: [
      "Sign in to access your certification dashboard",
      "Add staff members to the system",
      "Record certifications with issue and expiration dates",
      "Set up automatic renewal reminders",
      "View certification status dashboard"
    ],
    tips: [
      "Upload digital copies of certificates",
      "Create calendar events for renewal deadlines",
      "Review certification requirements annually"
    ]
  },
  {
    id: "calendar",
    title: "Compliance Calendar",
    shortTitle: "Calendar",
    description: "Track deadlines, certifications, reviews, and I WILL commitments all in one place.",
    icon: <Calendar className="h-5 w-5" />,
    image: calendarColorImg,
    link: "/calendar",
    videoId: "Aem61nyWcJc",
    videoTitle: "Discover the Hidden Loopholes in DODD Personal Funds",
    workflow: "Schedule & Track",
    steps: [
      "View urgent deadlines at the top",
      "Browse upcoming events sorted by date",
      "Sign in to add custom compliance events",
      "Track I WILL commitment targets",
      "Configure email reminders for important dates"
    ],
    tips: [
      "Check urgent deadlines weekly",
      "Review upcoming week every Monday",
      "Sign in to sync events across devices"
    ]
  }
];

export default function UserGuidePage() {
  const [activeSection, setActiveSection] = useState(guideSections[0].id);
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [showQuickTour, setShowQuickTour] = useState(false);
  const { isDemoMode, enableDemoMode } = useDemo();

  const currentSection = guideSections.find(s => s.id === activeSection) || guideSections[0];
  const currentIndex = guideSections.findIndex(s => s.id === activeSection);

  const handleStartDemoTour = () => {
    if (!isDemoMode) {
      enableDemoMode();
    }
    setShowQuickTour(true);
  };

  const markComplete = () => {
    if (!completedSections.includes(activeSection)) {
      setCompletedSections(prev => [...prev, activeSection]);
      toast.success(`${currentSection.shortTitle} marked complete!`);
    }
    // Auto-advance to next section
    if (currentIndex < guideSections.length - 1) {
      setActiveSection(guideSections[currentIndex + 1].id);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setActiveSection(guideSections[currentIndex - 1].id);
    }
  };

  const goToNext = () => {
    if (currentIndex < guideSections.length - 1) {
      setActiveSection(guideSections[currentIndex + 1].id);
    }
  };

  const generatePDFContent = () => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FDC Compliance Hub - User Guide</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333;
            background: #fff;
          }
          .cover-page {
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
            color: white;
            text-align: center;
            page-break-after: always;
          }
          .cover-page h1 { font-size: 48px; margin-bottom: 20px; }
          .cover-page h2 { font-size: 24px; font-weight: normal; opacity: 0.9; }
          .cover-page .version { margin-top: 40px; opacity: 0.7; }
          
          .toc-page {
            padding: 60px;
            page-break-after: always;
          }
          .toc-page h2 { 
            color: #1e3a5f; 
            font-size: 28px; 
            margin-bottom: 30px;
            border-bottom: 3px solid #1e3a5f;
            padding-bottom: 10px;
          }
          .toc-item {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px dotted #ddd;
          }
          .toc-item span:first-child { font-weight: 500; }
          
          .section {
            padding: 40px 60px;
            page-break-after: always;
          }
          .section-header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 20px;
          }
          .section-icon {
            width: 50px;
            height: 50px;
            background: #1e3a5f;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
          }
          .section h2 { 
            color: #1e3a5f; 
            font-size: 28px;
          }
          .section-description {
            font-size: 16px;
            color: #666;
            margin-bottom: 25px;
            padding: 15px;
            background: #f8f9fa;
            border-left: 4px solid #1e3a5f;
          }
          .mockup-image {
            width: 100%;
            max-width: 800px;
            margin: 20px auto;
            display: block;
            border: 1px solid #ddd;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }
          .steps-section, .tips-section {
            margin-top: 30px;
          }
          .steps-section h3, .tips-section h3 {
            color: #1e3a5f;
            font-size: 18px;
            margin-bottom: 15px;
          }
          .steps-list, .tips-list {
            list-style: none;
            padding: 0;
          }
          .steps-list li {
            padding: 10px 15px;
            margin: 8px 0;
            background: #f0f7ff;
            border-radius: 6px;
            position: relative;
            padding-left: 45px;
          }
          .steps-list li::before {
            content: counter(step);
            counter-increment: step;
            position: absolute;
            left: 12px;
            width: 24px;
            height: 24px;
            background: #1e3a5f;
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
          }
          .steps-list { counter-reset: step; }
          
          .tips-list li {
            padding: 10px 15px;
            margin: 8px 0;
            background: #fff8e6;
            border-radius: 6px;
            border-left: 4px solid #f0ad4e;
          }
          .tips-list li::before {
            content: "💡 ";
          }
          
          @media print {
            .section, .toc-page {
              page-break-after: always;
            }
            .cover-page {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <div class="cover-page">
          <h1>📋 FDC Compliance Hub</h1>
          <h2>Complete User Guide</h2>
          <p class="version">Version 2.0 | ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="toc-page">
          <h2>📑 Table of Contents</h2>
          ${guideSections.map((section, index) => `
            <div class="toc-item">
              <span>${index + 1}. ${section.title}</span>
              <span>Page ${index + 3}</span>
            </div>
          `).join('')}
        </div>
        
        ${guideSections.map((section, index) => `
          <div class="section">
            <div class="section-header">
              <div class="section-icon">${index + 1}</div>
              <h2>${section.title}</h2>
            </div>
            <p class="section-description">${section.description}</p>
            
            <img src="${section.image}" alt="${section.title} Screenshot" class="mockup-image" />
            
            <div class="steps-section">
              <h3>📝 How to Use</h3>
              <ol class="steps-list">
                ${section.steps.map(step => `<li>${step}</li>`).join('')}
              </ol>
            </div>
            
            <div class="tips-section">
              <h3>💡 Pro Tips</h3>
              <ul class="tips-list">
                ${section.tips.map(tip => `<li>${tip}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
      </body>
      </html>
    `;
  };

  const handleViewPDF = () => {
    const content = generatePDFContent();
    openPrintableContent(content, {
      title: "FDC User Guide",
      onError: (error) => toast.error(error)
    });
    toast.success("User guide opened");
  };

  const handleViewPresentation = async () => {
    const slides: SlideContent[] = guideSections.map(section => ({
      title: section.title,
      description: section.description,
      imageUrl: section.image,
      steps: section.steps,
      tips: section.tips
    }));
    
    await openPresentation({
      title: "FDC Compliance Hub - User Guide",
      subtitle: "Complete Feature Walkthrough",
      slides,
      onError: (error) => toast.error(error)
    });
    toast.success("Presentation opened");
  };

  const handleDownloadPresentation = async () => {
    const slides: SlideContent[] = guideSections.map(section => ({
      title: section.title,
      description: section.description,
      imageUrl: section.image,
      steps: section.steps,
      tips: section.tips
    }));
    
    await downloadPresentation({
      title: "FDC-User-Guide",
      subtitle: "Complete Feature Walkthrough",
      slides,
      onError: (error) => toast.error(error)
    });
    toast.success("Presentation downloaded!");
  };

  const userGuideFAQs = [
    { question: "How do I take the Compliance Snapshot?", answer: "Navigate to the Snapshot page, click 'Start Assessment', answer the questions across all 5 domains, and submit to get your results." },
    { question: "Can I track my team's certifications?", answer: "Yes! The Certification Tracker allows you to add staff, record certifications with expiration dates, and receive renewal reminders." },
    { question: "How does the Site Prep Checklist work?", answer: "The Site Prep Checklist guides you through preparing for regulatory inspections. Click items to mark them complete and track your overall progress." },
  ];

  const progress = Math.round((completedSections.length / guideSections.length) * 100);

  return (
    <Layout>
      <PageSEOConfig page="userGuide" />
      <FAQSchema faqs={userGuideFAQs} />
      
      {showQuickTour && (
        <DemoQuickTour onClose={() => setShowQuickTour(false)} />
      )}

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r bg-muted/30 flex flex-col shrink-0 hidden md:flex">
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">User Guide</h2>
            </div>
            
            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <ScrollArea className="flex-1 p-2">
            <nav className="space-y-1">
              {guideSections.map((section, index) => {
                const isActive = section.id === activeSection;
                const isComplete = completedSections.includes(section.id);
                
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-sm" 
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <div className={cn(
                      "flex items-center justify-center w-7 h-7 rounded-md text-sm font-medium shrink-0",
                      isActive 
                        ? "bg-primary-foreground/20" 
                        : isComplete 
                          ? "bg-accent/20 text-accent-foreground" 
                          : "bg-muted"
                    )}>
                      {isComplete ? <Check className="h-4 w-4" /> : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        "text-sm font-medium truncate",
                        isActive && "text-primary-foreground"
                      )}>
                        {section.shortTitle}
                      </div>
                      <div className={cn(
                        "text-xs truncate",
                        isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                      )}>
                        {section.workflow}
                      </div>
                    </div>
                    {isActive && <ChevronRight className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </nav>
          </ScrollArea>

          {/* Quick Actions */}
          <div className="p-3 border-t space-y-2">
            <Button 
              onClick={handleStartDemoTour} 
              variant="outline" 
              size="sm" 
              className="w-full gap-2"
            >
              <Map className="h-4 w-4" />
              Start Demo Tour
            </Button>
            <div className="flex gap-2">
              <Button onClick={handleViewPDF} variant="ghost" size="sm" className="flex-1">
                <FileText className="h-4 w-4" />
              </Button>
              <Button onClick={handleViewPresentation} variant="ghost" size="sm" className="flex-1">
                <Presentation className="h-4 w-4" />
              </Button>
              <Button onClick={handleDownloadPresentation} variant="ghost" size="sm" className="flex-1">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <motion.div 
            key={activeSection}
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto p-6"
          >
            {/* Mobile Navigation */}
            <div className="md:hidden mb-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {guideSections.map((section, index) => (
                  <Button
                    key={section.id}
                    variant={section.id === activeSection ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveSection(section.id)}
                    className="shrink-0"
                  >
                    {index + 1}. {section.shortTitle}
                  </Button>
                ))}
              </div>
            </div>

            {/* Section Header */}
            <div className="mb-6">
              <Badge variant="secondary" className="mb-2">
                Step {currentIndex + 1} of {guideSections.length} • {currentSection.workflow}
              </Badge>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {currentSection.title}
              </h1>
              <p className="text-muted-foreground text-lg">
                {currentSection.description}
              </p>
            </div>

            {/* Screenshot */}
            <Card className="mb-6 overflow-hidden">
              <div className="relative group">
                <img 
                  src={currentSection.image} 
                  alt={`${currentSection.title} interface`}
                  className="w-full"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Button asChild>
                    <Link to={currentSection.link}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Try It Now
                    </Link>
                  </Button>
                  {currentSection.videoId && (
                    <Button 
                      variant="secondary"
                      onClick={() => window.open(`https://www.youtube.com/watch?v=${currentSection.videoId}`, '_blank')}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Watch Video
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Video Embed */}
            {currentSection.videoId && (
              <Card className="mb-6">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Play className="h-5 w-5 text-primary" />
                    Video Tutorial
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <iframe
                      src={`https://www.youtube.com/embed/${currentSection.videoId}?rel=0`}
                      title={currentSection.videoTitle || `${currentSection.title} Demo`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Steps & Tips Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* How to Use */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    How to Use
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ol className="space-y-3">
                    {currentSection.steps.map((step, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-sm text-muted-foreground">{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              {/* Pro Tips */}
              <Card className="bg-accent/5 border-accent/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-accent" />
                    Pro Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3">
                    {currentSection.tips.map((tip, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-accent">💡</span>
                        <span className="text-sm text-muted-foreground">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Action Bar */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={goToPrevious}
                      disabled={currentIndex === 0}
                      className="gap-1"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={goToNext}
                      disabled={currentIndex === guideSections.length - 1}
                      className="gap-1"
                    >
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button asChild variant="outline" size="sm">
                      <Link to={currentSection.link}>
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Open {currentSection.shortTitle}
                      </Link>
                    </Button>
                    <Button 
                      onClick={markComplete}
                      disabled={completedSections.includes(activeSection)}
                      size="sm"
                      className="gap-1"
                    >
                      {completedSections.includes(activeSection) ? (
                        <>
                          <Check className="h-4 w-4" />
                          Completed
                        </>
                      ) : (
                        <>
                          Mark Complete
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Celebration for completing all */}
            {completedSections.length === guideSections.length && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6"
              >
                <Card className="bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30">
                  <CardContent className="py-6 text-center">
                    <div className="text-4xl mb-2">🎉</div>
                    <h3 className="text-xl font-bold text-accent-foreground mb-2">
                      You've Completed the User Guide!
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      You're now ready to master compliance with FDC Compliance Hub
                    </p>
                    <Button asChild>
                      <Link to="/dashboard">
                        Go to Dashboard
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        </main>
      </div>
    </Layout>
  );
}
