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
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Map,
  Play,
  Video,
  Sparkles,
  Zap,
  MapPin,
  Presentation
} from "lucide-react";
import { toast } from "sonner";
import { DemoQuickTour } from "@/components/DemoQuickTour";
import { useDemo } from "@/contexts/DemoContext";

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
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15
    }
  }
};

// Color themes for sections
const sectionColors = [
  { bg: "from-blue-500/20 to-blue-600/10", border: "border-blue-500/30", icon: "bg-blue-500", badge: "bg-blue-500/20 text-blue-400" },
  { bg: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/30", icon: "bg-emerald-500", badge: "bg-emerald-500/20 text-emerald-400" },
  { bg: "from-purple-500/20 to-purple-600/10", border: "border-purple-500/30", icon: "bg-purple-500", badge: "bg-purple-500/20 text-purple-400" },
  { bg: "from-amber-500/20 to-amber-600/10", border: "border-amber-500/30", icon: "bg-amber-500", badge: "bg-amber-500/20 text-amber-400" },
  { bg: "from-rose-500/20 to-rose-600/10", border: "border-rose-500/30", icon: "bg-rose-500", badge: "bg-rose-500/20 text-rose-400" },
  { bg: "from-cyan-500/20 to-cyan-600/10", border: "border-cyan-500/30", icon: "bg-cyan-500", badge: "bg-cyan-500/20 text-cyan-400" },
];

interface GuideSection {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  image: string;
  link: string;
  videoId?: string;
  videoTitle?: string;
  steps: string[];
  tips: string[];
}

const guideSections: GuideSection[] = [
  {
    id: "dashboard",
    title: "Command Dashboard",
    description: "Your central hub for monitoring compliance status, upcoming deadlines, and quick access to all tools.",
    icon: <LayoutDashboard className="h-6 w-6" />,
    image: dashboardColorImg,
    link: "/dashboard",
    videoId: "LZ4v_iL-MT8",
    videoTitle: "DODD Compliance Made Easy - Platform Overview",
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
    description: "A comprehensive self-assessment tool that evaluates your facility across 5 key compliance domains using our SCALE methodology.",
    icon: <ClipboardCheck className="h-6 w-6" />,
    image: snapshotColorImg,
    link: "/snapshot",
    videoId: "MTep43ZIr4A",
    videoTitle: "Avoid 5 Costly Errors - Compliance Assessment Guide",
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
    description: "A detailed checklist to ensure your facility is ready for regulatory inspections and reviews.",
    icon: <CheckSquare className="h-6 w-6" />,
    image: siteprepColorImg,
    link: "/site-prep",
    videoId: "L8UzD6vmgpY",
    videoTitle: "The Surprising Truth About Recordkeeping",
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
    description: "Watch required and recommended training videos for DODD compliance.",
    icon: <GraduationCap className="h-6 w-6" />,
    image: trainingColorImg,
    link: "/videos",
    videoId: "EMdua1YGqxw",
    videoTitle: "Unlock the Secrets of DODD Service Planning",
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
    description: "Manage staff certifications, track expiration dates, and ensure continuous compliance.",
    icon: <Award className="h-6 w-6" />,
    image: certificationColorImg,
    link: "/certifications",
    videoId: "L9rRrv-Whog",
    videoTitle: "Breaking Down DODD Personnel & Policy Rules",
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
    description: "Track deadlines, certifications, reviews, and I WILL commitments all in one place.",
    icon: <Calendar className="h-6 w-6" />,
    image: calendarColorImg,
    link: "/calendar",
    videoId: "Aem61nyWcJc",
    videoTitle: "Discover the Hidden Loopholes in DODD Personal Funds",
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

const additionalFeatures = [
  {
    title: "Document Vault",
    icon: <FileText className="h-5 w-5" />,
    description: "Securely store and organize compliance documents with expiration tracking.",
    link: "/document-vault"
  },
  {
    title: "POC Helper",
    icon: <Target className="h-5 w-5" />,
    description: "Create Plans of Correction with guided templates and best practices.",
    link: "/poc-helper"
  },
  {
    title: "Staff Management",
    icon: <Users className="h-5 w-5" />,
    description: "Manage staff records, roles, and compliance responsibilities.",
    link: "/staff-onboarding"
  },
  {
    title: "Progress Analytics",
    icon: <FileBarChart className="h-5 w-5" />,
    description: "Track compliance improvements over time with detailed reports.",
    link: "/progress-analytics"
  },
  {
    title: "Mindset Journal",
    icon: <BookOpen className="h-5 w-5" />,
    description: "Leadership development tool for continuous improvement mindset.",
    link: "/mindset-journal"
  }
];

export default function UserGuidePage() {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [showQuickNav, setShowQuickNav] = useState(true);
  const [showQuickTour, setShowQuickTour] = useState(false);
  const { isDemoMode, enableDemoMode } = useDemo();

  const toggleSection = (id: string) => {
    setExpandedSections(prev => 
      prev.includes(id) 
        ? prev.filter(s => s !== id) 
        : [...prev, id]
    );
  };

  const expandAll = () => setExpandedSections(guideSections.map(s => s.id));
  const collapseAll = () => setExpandedSections([]);

  const handleStartDemoTour = () => {
    if (!isDemoMode) {
      enableDemoMode();
    }
    setShowQuickTour(true);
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
            display: flex;
            align-items: center;
            gap: 8px;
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
          
          .additional-features {
            padding: 40px 60px;
            page-break-after: always;
          }
          .additional-features h2 {
            color: #1e3a5f;
            font-size: 28px;
            margin-bottom: 30px;
            border-bottom: 3px solid #1e3a5f;
            padding-bottom: 10px;
          }
          .feature-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }
          .feature-card {
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #e9ecef;
          }
          .feature-card h4 {
            color: #1e3a5f;
            margin-bottom: 8px;
          }
          .feature-card p {
            color: #666;
            font-size: 14px;
          }
          
          .contact-page {
            padding: 60px;
            text-align: center;
          }
          .contact-page h2 {
            color: #1e3a5f;
            font-size: 28px;
            margin-bottom: 20px;
          }
          .contact-box {
            max-width: 500px;
            margin: 30px auto;
            padding: 30px;
            background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
            color: white;
            border-radius: 12px;
          }
          .contact-box h3 { font-size: 22px; margin-bottom: 15px; }
          .contact-box p { opacity: 0.9; margin-bottom: 20px; }
          .contact-box a {
            display: inline-block;
            padding: 12px 30px;
            background: white;
            color: #1e3a5f;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          }
          
          .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #ddd;
          }
          
          @media print {
            .section, .toc-page, .additional-features, .contact-page {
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
        <!-- Cover Page -->
        <div class="cover-page">
          <h1>📋 FDC Compliance Hub</h1>
          <h2>Complete User Guide</h2>
          <p class="version">Version 1.0 | ${new Date().toLocaleDateString()}</p>
        </div>
        
        <!-- Table of Contents -->
        <div class="toc-page">
          <h2>📑 Table of Contents</h2>
          ${guideSections.map((section, index) => `
            <div class="toc-item">
              <span>${index + 1}. ${section.title}</span>
              <span>Page ${index + 3}</span>
            </div>
          `).join('')}
          <div class="toc-item">
            <span>${guideSections.length + 1}. Additional Features</span>
            <span>Page ${guideSections.length + 3}</span>
          </div>
          <div class="toc-item">
            <span>${guideSections.length + 2}. Get Support</span>
            <span>Page ${guideSections.length + 4}</span>
          </div>
        </div>
        
        <!-- Feature Sections -->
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
              <h3>Pro Tips</h3>
              <ul class="tips-list">
                ${section.tips.map(tip => `<li>${tip}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
        
        <!-- Additional Features -->
        <div class="additional-features">
          <h2>🔧 Additional Features</h2>
          <div class="feature-grid">
            ${additionalFeatures.map(feature => `
              <div class="feature-card">
                <h4>${feature.title}</h4>
                <p>${feature.description}</p>
              </div>
            `).join('')}
          </div>
        </div>
        
        <!-- Contact Page -->
        <div class="contact-page">
          <h2>Need Help?</h2>
          <p>Our compliance experts are here to help you succeed.</p>
          
          <div class="contact-box">
            <h3>🎯 Free Consultation</h3>
            <p>Get personalized guidance from our team of compliance specialists.</p>
            <a href="mailto:support@fdccompliance.com">Schedule a Call</a>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} FDC Compliance Hub. All rights reserved.</p>
            <p>This guide is for reference purposes. Always consult with regulatory experts for specific compliance requirements.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handleViewPDF = () => {
    const content = generatePDFContent();
    openPrintableContent(content, {
      title: "FDC User Guide",
      onError: (error) => {
        toast.error(error);
      }
    });
    toast.success("User guide opened");
  };

  const handlePrintPDF = () => {
    const content = generatePDFContent();
    openPrintableContent(content, {
      title: "FDC User Guide",
      onError: (error) => {
        toast.error(error);
      }
    });
    toast.success("Print dialog opened");
  };

  // PowerPoint/Presentation handlers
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

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Also expand the section
      if (!expandedSections.includes(sectionId)) {
        setExpandedSections(prev => [...prev, sectionId]);
      }
    }
  };

  return (
    <Layout>
      <PageSEOConfig page="userGuide" />
      <FAQSchema faqs={userGuideFAQs} />
      <div className="container max-w-6xl mx-auto py-8 px-4">
        {/* Simplified Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            User Guide
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Step-by-step guidance for all features. Click any section to learn more.
          </p>
        </div>

        {/* Collapsible Quick Navigation */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardHeader className="py-3 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-medium">Quick Navigation</CardTitle>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowQuickNav(!showQuickNav)}
                className="gap-1 h-7 px-2"
              >
                {showQuickNav ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showQuickNav ? "Hide" : "Show"}
              </Button>
            </div>
          </CardHeader>
          {showQuickNav && (
            <CardContent className="pt-0 pb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {guideSections.map((section, index) => {
                  const colorTheme = sectionColors[index % sectionColors.length];
                  return (
                    <Button
                      key={section.id}
                      variant="outline"
                      size="sm"
                      onClick={() => scrollToSection(section.id)}
                      className={`gap-1.5 text-xs h-8 px-3 shrink-0 hover:scale-105 transition-transform ${colorTheme.border}`}
                    >
                      <span className={`w-5 h-5 rounded flex items-center justify-center ${colorTheme.icon} text-white text-[10px] font-medium`}>
                        {index + 1}
                      </span>
                      {section.title.replace(' Assessment', '').replace(' Checklist', '').replace(' Tracker', '')}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Compact Demo Tour CTA */}
        <Card className="mb-6 border border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">New Here? Try the Interactive Demo</h3>
                  <p className="text-sm text-muted-foreground">Explore features with sample data in ~5 minutes</p>
                </div>
              </div>
              <Button onClick={handleStartDemoTour} size="sm" className="gap-1">
                <Map className="h-4 w-4" />
                Start Guided Tour
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Collapsible Export & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={expandAll}>
              Expand All
            </Button>
            <Button variant="ghost" size="sm" onClick={collapseAll}>
              Collapse All
            </Button>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowExportOptions(!showExportOptions)}
            className="gap-1"
          >
            <Download className="h-4 w-4" />
            Export Options
            <ChevronDown className={`h-4 w-4 transition-transform ${showExportOptions ? 'rotate-180' : ''}`} />
          </Button>
        </div>
        
        {showExportOptions && (
          <Card className="mb-4 animate-fade-in">
            <CardContent className="py-4">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* PDF Export Options */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    PDF Export
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={handleViewPDF} variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button onClick={handlePrintPDF} variant="outline" size="sm">
                      <Printer className="h-4 w-4 mr-1" />
                      Print
                    </Button>
                    <Button onClick={handlePrintPDF} size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Save PDF
                    </Button>
                  </div>
                </div>
                
                {/* Presentation Export Options */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Presentation className="h-4 w-4 text-primary" />
                    Presentation (Slides)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={handleViewPresentation} variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button onClick={handleDownloadPresentation} size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground mt-3">
                💡 Tip: Download the presentation and open in your browser, then use File → Print → Save as PDF for best results.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Guide Sections */}
        <motion.div 
          className="space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {guideSections.map((section, index) => {
            const colorTheme = sectionColors[index % sectionColors.length];
            return (
              <motion.div key={section.id} id={section.id} variants={itemVariants}>
                <Card 
                  className={`overflow-hidden border ${colorTheme.border} transition-all duration-200 hover:shadow-md scroll-mt-24`}
                >
                <CardHeader 
                  className="cursor-pointer hover:bg-muted/30 transition-colors py-4"
                  onClick={() => toggleSection(section.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${colorTheme.icon} text-white`}>
                        {section.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">
                            {section.title}
                          </CardTitle>
                          <Badge variant="secondary" className="text-xs">
                            {index + 1}
                          </Badge>
                        </div>
                        <CardDescription className="text-sm line-clamp-1">
                          {section.description}
                        </CardDescription>
                      </div>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${expandedSections.includes(section.id) ? 'rotate-180' : ''}`} />
                  </div>
                </CardHeader>
              
              {expandedSections.includes(section.id) && (
                <CardContent className="pt-0 animate-fade-in">
                  <Separator className="mb-4" />
                  
                  {/* Compact layout: Image + Actions side by side on larger screens */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    {/* Screenshot */}
                    <div className="relative group">
                      <img 
                        src={section.image} 
                        alt={`${section.title} interface`}
                        className="w-full rounded-lg border shadow-sm"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <Button asChild size="sm">
                          <Link to={section.link}>
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Try It
                          </Link>
                        </Button>
                      </div>
                    </div>

                    {/* Video Demo - compact */}
                    {section.videoId && (
                      <div className="aspect-video rounded-lg overflow-hidden border bg-muted">
                        <iframe
                          src={`https://www.youtube.com/embed/${section.videoId}?rel=0`}
                          title={section.videoTitle || `${section.title} Demo`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap justify-center gap-2 mb-4">
                    <Button asChild variant="outline" size="sm">
                      <Link to={section.link}>
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Open {section.title}
                      </Link>
                    </Button>
                    {section.videoId && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => window.open(`https://www.youtube.com/watch?v=${section.videoId}`, '_blank')}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Full Video
                      </Button>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Steps - Compact */}
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                        <ArrowRight className="h-3 w-3 text-primary" />
                        How to Use
                      </h4>
                      <ol className="space-y-1 text-sm text-muted-foreground">
                        {section.steps.slice(0, 4).map((step, stepIndex) => (
                          <li key={stepIndex} className="flex items-start gap-2">
                            <span className="text-primary font-medium">{stepIndex + 1}.</span>
                            <span className="line-clamp-1">{step}</span>
                          </li>
                        ))}
                        {section.steps.length > 4 && (
                          <li className="text-xs text-muted-foreground">+{section.steps.length - 4} more steps</li>
                        )}
                      </ol>
                    </div>

                    {/* Tips - Compact */}
                    <div className="p-3 bg-accent/30 rounded-lg">
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                        💡 Pro Tips
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        {section.tips.slice(0, 3).map((tip, tipIndex) => (
                          <li key={tipIndex} className="line-clamp-1">• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Compact Additional Features */}
        <Card className="mt-6">
          <CardHeader className="py-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">More Features</CardTitle>
              <Badge variant="secondary">{additionalFeatures.length} tools</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {additionalFeatures.map((feature, index) => (
                <Link 
                  key={index}
                  to={feature.link}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    {feature.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground truncate">{feature.description}</p>
                  </div>
                  <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Compact Help CTA */}
        <Card className="mt-6 bg-primary text-primary-foreground">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h3 className="font-semibold text-lg">Need Personalized Help?</h3>
                <p className="text-sm opacity-90">Our compliance experts are ready to assist.</p>
              </div>
              <Button variant="secondary" size="sm" asChild>
                <a href="/dashboard">
                  Schedule Consultation
                  <ArrowRight className="h-4 w-4 ml-1" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demo Quick Tour */}
      {showQuickTour && (
        <DemoQuickTour 
          onComplete={() => setShowQuickTour(false)}
          onClose={() => setShowQuickTour(false)}
        />
      )}
    </Layout>
  );
}
