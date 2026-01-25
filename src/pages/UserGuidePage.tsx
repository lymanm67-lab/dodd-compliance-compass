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
  Play,
  Video,
  Sparkles,
  Zap,
  MapPin
} from "lucide-react";
import { toast } from "sonner";
import { DemoQuickTour, StartQuickTourButton } from "@/components/DemoQuickTour";
import { StartDemoTourButton } from "@/components/DemoTourGuide";
import { useDemo } from "@/contexts/DemoContext";

// Import mockup images
import commandDashboardHero from "@/assets/guide/command-dashboard-hero.png";
import snapshotMockup from "@/assets/guide/snapshot-mockup.png";
import siteprepMockup from "@/assets/guide/siteprep-mockup.png";
import trainingMockup from "@/assets/guide/training-mockup.png";
import certificationMockup from "@/assets/guide/certification-mockup.png";
import calendarMockup from "@/assets/guide/calendar-mockup.png";

// Import actual screenshots
import snapshotScreenshot from "@/assets/guide/snapshot-screenshot.png";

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
    image: commandDashboardHero,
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
    image: snapshotScreenshot,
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
    image: siteprepMockup,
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
    image: trainingMockup,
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
    image: certificationMockup,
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
    image: calendarMockup,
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
  const [expandedSections, setExpandedSections] = useState<string[]>(guideSections.map(s => s.id));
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

  const userGuideFAQs = [
    { question: "How do I take the Compliance Snapshot?", answer: "Navigate to the Snapshot page, click 'Start Assessment', answer the questions across all 5 domains, and submit to get your results." },
    { question: "Can I track my team's certifications?", answer: "Yes! The Certification Tracker allows you to add staff, record certifications with expiration dates, and receive renewal reminders." },
    { question: "How does the Site Prep Checklist work?", answer: "The Site Prep Checklist guides you through preparing for regulatory inspections. Click items to mark them complete and track your overall progress." },
  ];

  return (
    <Layout>
      <PageSEOConfig page="userGuide" />
      <FAQSchema faqs={userGuideFAQs} />
      <div className="container max-w-6xl mx-auto py-8 px-4">
        {/* Header with gradient */}
        <div className="text-center mb-10 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-emerald-500/10 rounded-3xl blur-3xl -z-10" />
          <Badge className="mb-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0">
            📚 Complete Documentation
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
            User Guide
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Master every feature of the FDC Compliance Hub. From assessments to certifications, 
            we've got you covered with step-by-step guidance.
          </p>
          <div className="flex justify-center gap-4 mt-6">
            <Badge variant="outline" className="gap-1 px-3 py-1">
              <span className="text-blue-400">●</span> 6 Core Features
            </Badge>
            <Badge variant="outline" className="gap-1 px-3 py-1">
              <span className="text-emerald-400">●</span> Video Tutorials
            </Badge>
            <Badge variant="outline" className="gap-1 px-3 py-1">
              <span className="text-purple-400">●</span> Pro Tips
            </Badge>
          </div>
        </div>

        {/* Prominent Demo Tour CTA */}
        <Card className="mb-8 border-2 border-primary/30 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <CardContent className="py-8 relative">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4 flex-1">
                <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground shrink-0">
                  <Sparkles className="h-8 w-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-xl">New Here? Take the Interactive Demo Tour!</h3>
                    <Badge className="bg-accent text-accent-foreground">Recommended</Badge>
                  </div>
                  <p className="text-muted-foreground mb-3">
                    Explore all features with sample data in just 5 minutes. See how the Compliance Hub can transform your workflow.
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Zap className="h-4 w-4 text-primary" />
                      12 features highlighted
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-primary" />
                      Step-by-step navigation
                    </span>
                    <span className="flex items-center gap-1">
                      <Play className="h-4 w-4 text-primary" />
                      ~5 min to complete
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Button 
                  size="lg" 
                  onClick={handleStartDemoTour}
                  className="gap-2 text-base px-6"
                >
                  <Play className="h-5 w-5" />
                  Start Quick Tour
                </Button>
                <StartDemoTourButton className="h-11" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Actions */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">Export Options</h3>
                <p className="text-sm text-muted-foreground">
                  Download as PDF or print for PowerPoint conversion
                </p>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleViewPDF} variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  View PDF
                </Button>
                <Button onClick={handlePrintPDF} variant="outline">
                  <Printer className="h-4 w-4 mr-2" />
                  Print PDF
                </Button>
                <Button onClick={handlePrintPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Save as PDF
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="flex justify-end gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={expandAll}>
            Expand All
          </Button>
          <Button variant="ghost" size="sm" onClick={collapseAll}>
            Collapse All
          </Button>
        </div>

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
              <motion.div key={section.id} variants={itemVariants}>
                <Card 
                  className={`overflow-hidden border-2 ${colorTheme.border} bg-gradient-to-br ${colorTheme.bg} transition-all duration-300 hover:shadow-lg hover:scale-[1.01]`}
                >
                <CardHeader 
                  className="cursor-pointer hover:bg-background/50 transition-colors"
                  onClick={() => toggleSection(section.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`flex items-center justify-center w-14 h-14 rounded-xl ${colorTheme.icon} text-white shadow-lg`}>
                        {section.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <Badge className={colorTheme.badge}>
                            Step {index + 1}
                          </Badge>
                          <CardTitle className="text-xl">
                            {section.title}
                          </CardTitle>
                        </div>
                        <CardDescription className="mt-1 text-base">
                          {section.description}
                        </CardDescription>
                      </div>
                    </div>
                    <div className={`p-2 rounded-full ${colorTheme.badge}`}>
                      {expandedSections.includes(section.id) ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                </CardHeader>
              
              {expandedSections.includes(section.id) && (
                <CardContent className="pt-0">
                  <Separator className="mb-6" />
                  
                  {/* Screenshot with Try It button */}
                  <div className="mb-6 relative group">
                    <img 
                      src={section.image} 
                      alt={`${section.title} interface`}
                      className="w-full rounded-lg border shadow-sm"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Button asChild size="lg" className="shadow-lg">
                        <Link to={section.link}>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Try It Now
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Video Demo */}
                  {section.videoId && (
                    <div className="mb-6">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Video className="h-4 w-4 text-primary" />
                        Video Demo
                      </h4>
                      <div className="aspect-video rounded-lg overflow-hidden border shadow-sm bg-muted">
                        <iframe
                          src={`https://www.youtube.com/embed/${section.videoId}?rel=0`}
                          title={section.videoTitle || `${section.title} Demo`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground mt-2 text-center">
                        {section.videoTitle}
                      </p>
                    </div>
                  )}

                  {/* Try It Button (always visible) */}
                  <div className="mb-6 flex justify-center gap-3">
                    <Button asChild variant="outline" size="lg">
                      <Link to={section.link}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open {section.title}
                      </Link>
                    </Button>
                    {section.videoId && (
                      <Button 
                        variant="secondary" 
                        size="lg"
                        onClick={() => window.open(`https://www.youtube.com/watch?v=${section.videoId}`, '_blank')}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Watch Full Video
                      </Button>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Steps */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <ArrowRight className="h-4 w-4 text-primary" />
                        How to Use
                      </h4>
                      <ol className="space-y-2">
                        {section.steps.map((step, stepIndex) => (
                          <li 
                            key={stepIndex}
                            className="flex items-start gap-3 text-sm"
                          >
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                              {stepIndex + 1}
                            </span>
                            <span className="pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Tips */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="text-yellow-500">💡</span>
                        Pro Tips
                      </h4>
                      <ul className="space-y-2">
                        {section.tips.map((tip, tipIndex) => (
                          <li 
                            key={tipIndex}
                            className="text-sm p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border-l-4 border-yellow-400"
                          >
                            {tip}
                          </li>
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

        {/* Additional Features */}
        <Card className="mt-8 border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Additional Features</CardTitle>
                <CardDescription>
                  Explore more tools to enhance your compliance management
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {additionalFeatures.map((feature, index) => {
                const colors = ["from-blue-500/10 to-blue-600/5 hover:border-blue-500/50", "from-emerald-500/10 to-emerald-600/5 hover:border-emerald-500/50", "from-purple-500/10 to-purple-600/5 hover:border-purple-500/50", "from-amber-500/10 to-amber-600/5 hover:border-amber-500/50", "from-rose-500/10 to-rose-600/5 hover:border-rose-500/50"];
                const iconColors = ["bg-blue-500", "bg-emerald-500", "bg-purple-500", "bg-amber-500", "bg-rose-500"];
                return (
                  <Link 
                    key={index}
                    to={feature.link}
                    className={`p-4 rounded-xl border-2 bg-gradient-to-br ${colors[index % colors.length]} transition-all group block hover:scale-[1.02] hover:shadow-lg`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-2 rounded-lg ${iconColors[index % iconColors.length]} text-white shadow-md`}>
                        {feature.icon}
                      </div>
                      <h4 className="font-semibold group-hover:text-primary transition-colors">{feature.title}</h4>
                      <ExternalLink className="h-4 w-4 ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Help CTA */}
        <Card className="mt-8 border-0 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-white/5" />
          <CardContent className="pt-6 relative">
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-4">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="text-3xl font-bold mb-3">Need Personalized Help?</h3>
              <p className="opacity-90 mb-6 max-w-md mx-auto text-lg">
                Our compliance experts are ready to help you navigate complex requirements and optimize your processes.
              </p>
              <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90 shadow-xl" asChild>
                <a href="/dashboard">
                  Schedule Free Consultation
                  <ArrowRight className="h-4 w-4 ml-2" />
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
