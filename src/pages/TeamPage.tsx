import { Helmet } from "react-helmet-async";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Bot, Mail, Megaphone, FileText, Search,
  Crown, Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const AI_EMPLOYEES = [
  {
    name: "Mara",
    title: "Marketing Specialist",
    description: "Crafts and deploys targeted email campaigns across all audience segments every Monday.",
    icon: Mail,
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-400",
    initials: "MS",
    specialty: "Email Campaigns · Audience Segmentation · Conversion Optimization",
  },
  {
    name: "Preston",
    title: "PR Specialist",
    description: "Writes compelling press releases, announcements, and thought-leadership pieces to build brand authority.",
    icon: Megaphone,
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-500/10",
    textColor: "text-purple-400",
    initials: "PR",
    specialty: "Press Releases · Brand Voice · Media Strategy",
  },
  {
    name: "Blake",
    title: "Blog Specialist",
    description: "Publishes SEO-optimized articles with full social media promotion packs, ready to share.",
    icon: FileText,
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-400",
    initials: "BS",
    specialty: "Content Writing · Social Packs · Article Strategy",
  },
  {
    name: "Sierra",
    title: "SEO Specialist",
    description: "Analyzes keyword opportunities, content gaps, and generates optimization briefs to boost rankings.",
    icon: Search,
    color: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-500/10",
    textColor: "text-amber-400",
    initials: "SE",
    specialty: "Keyword Research · Content Gaps · Ranking Strategy",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function TeamPage() {
  return (
    <>
      <Helmet>
        <title>Our Team | FocusOS™</title>
        <meta name="description" content="Meet the FocusOS™ team — Dr. Lyman Montgomery and four AI employees powering compliance marketing." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            The FocusOS™ Team
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A founder-led operation backed by four AI employees that work around the clock
            to grow, optimize, and amplify FocusOS™ across every channel.
          </p>
        </div>

        {/* Founder Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <Avatar className="h-24 w-24 border-2 border-primary/40 shadow-lg shadow-primary/10">
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                    LM
                  </AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left space-y-2 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <h2 className="text-2xl font-bold">Dr. Lyman Montgomery</h2>
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400/50 shadow-lg shadow-amber-500/20 w-fit">
                      <Crown className="h-3 w-3 mr-1" />
                      Founder
                    </Badge>
                  </div>
                  <p className="text-muted-foreground font-medium">Founder & Developer</p>
                  <p className="text-sm text-foreground max-w-lg">
                    Creator of FocusOS™ — the compliance operating system built for Ohio DODD Providers
                    and Home Health Agencies. Turning complex regulatory requirements into streamlined,
                    audit-ready workflows.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Employees Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <Sparkles className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">AI Employees</h2>
              <p className="text-sm text-foreground">Autonomous agents that run every Monday at 9 AM ET</p>
            </div>
          </div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {AI_EMPLOYEES.map((agent) => {
              const Icon = agent.icon;
              return (
                <motion.div key={agent.name} variants={cardVariants}>
      <DemoDataBadge className="mb-4" />
                  <Card className="relative overflow-hidden h-full hover:border-primary/30 transition-colors">
                    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${agent.color}`} />
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-14 w-14 border border-border">
                          <AvatarFallback className={`${agent.bgColor} ${agent.textColor} font-bold`}>
                            <Bot className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg">{agent.name}</h3>
                            <Badge variant="outline" className={`text-[10px] ${agent.textColor}`}>
                              <Icon className="h-3 w-3 mr-1" />
                              AI
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-muted-foreground">{agent.title}</p>
                        </div>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">
                        {agent.description}
                      </p>
                      <div className="pt-1">
                        <p className="text-xs text-muted-foreground/70 font-medium tracking-wide uppercase">
                          Specialties
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{agent.specialty}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </>
  );
}
