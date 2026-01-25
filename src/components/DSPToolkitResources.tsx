import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ExternalLink, 
  Users, 
  BookOpen, 
  Heart, 
  Shield, 
  GraduationCap,
  Briefcase,
  MessageCircle,
  FileText,
  Video,
  Lightbulb
} from "lucide-react";

const TOOLKIT_RESOURCES = [
  {
    category: "Training & Development",
    icon: GraduationCap,
    color: "bg-blue-500",
    items: [
      { title: "DSP Core Competencies", description: "Essential skills every DSP needs" },
      { title: "Medication Administration", description: "Safe med passing procedures" },
      { title: "Documentation Best Practices", description: "Accurate and compliant records" },
      { title: "Crisis Prevention", description: "De-escalation techniques" }
    ]
  },
  {
    category: "Wellness & Self-Care",
    icon: Heart,
    color: "bg-pink-500",
    items: [
      { title: "Burnout Prevention", description: "Recognizing and addressing stress" },
      { title: "Work-Life Balance", description: "Setting healthy boundaries" },
      { title: "Peer Support Resources", description: "Connect with other DSPs" },
      { title: "Mental Health Resources", description: "Support for caregivers" }
    ]
  },
  {
    category: "Professional Resources",
    icon: Briefcase,
    color: "bg-green-500",
    items: [
      { title: "Career Pathways", description: "Advancement opportunities" },
      { title: "Certification Guide", description: "Credentials and certifications" },
      { title: "Advocacy Tools", description: "Speaking up for individuals" },
      { title: "Networking Opportunities", description: "Professional connections" }
    ]
  },
  {
    category: "Person-Centered Support",
    icon: Users,
    color: "bg-purple-500",
    items: [
      { title: "Person-Centered Thinking", description: "What matters TO vs FOR" },
      { title: "Building Relationships", description: "Trust and rapport" },
      { title: "Community Integration", description: "Meaningful inclusion" },
      { title: "Communication Strategies", description: "Supporting all abilities" }
    ]
  }
];

export function DSPToolkitResources() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <Badge className="mb-2 bg-primary/10 text-primary">
              <Users className="h-3 w-3 mr-1" />
              Ohio DODD Resource
            </Badge>
            <CardTitle>DSP & Provider Support Toolkit</CardTitle>
            <CardDescription>
              Comprehensive resources from DODD for Direct Support Professionals and providers
            </CardDescription>
          </div>
          <Button asChild>
            <a 
              href="https://padlet.com/DODDOhio/dsp-provider-support-toolkit-nxna3abrb2ov36pr" 
              target="_blank" 
              rel="noopener noreferrer"
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              Open Full Toolkit
            </a>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {TOOLKIT_RESOURCES.map((section) => (
            <Card key={section.category} className="border-muted">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${section.color} flex items-center justify-center`}>
                    <section.icon className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-base">{section.category}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <span className="font-medium">{item.title}</span>
                        <span className="text-muted-foreground"> - {item.description}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">Official DODD Resource</p>
              <p className="text-sm text-muted-foreground">
                The DSP & Provider Support Toolkit is maintained by the Ohio Department of 
                Developmental Disabilities. It contains training videos, downloadable resources, 
                webinar recordings, and links to support services for DSPs and agency leaders.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="outline" className="gap-1">
                  <Video className="h-3 w-3" />
                  Training Videos
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <FileText className="h-3 w-3" />
                  Downloadable Guides
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <MessageCircle className="h-3 w-3" />
                  Discussion Forums
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <BookOpen className="h-3 w-3" />
                  Webinar Archives
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
