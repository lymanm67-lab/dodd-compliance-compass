import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bell, 
  FileCheck,
  ExternalLink,
  AlertTriangle,
  Calendar,
  Download,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// Quick links to official DODD resources
const QUICK_LINKS = [
  { name: "DODD Forms Portal", url: "https://dodd.ohio.gov/forms-and-rules", icon: FileCheck },
  { name: "Provider Certification", url: "https://dodd.ohio.gov/providers/provider-certification", icon: Download },
  { name: "Incident Tracking", url: "https://dodd.ohio.gov/about-us/incident-tracking", icon: AlertTriangle },
  { name: "Training Calendar", url: "https://dodd.ohio.gov/providers/training", icon: Calendar },
];

// Form categories
const FORM_CATEGORIES = [
  { name: "Certification", count: 3, color: "bg-blue-500" },
  { name: "Incidents", count: 3, color: "bg-red-500" },
  { name: "ISP", count: 3, color: "bg-green-500" },
  { name: "Staffing", count: 3, color: "bg-purple-500" },
  { name: "Rights", count: 3, color: "bg-amber-500" },
  { name: "Billing", count: 2, color: "bg-emerald-500" },
];

export default function DODDResourcesPage() {
  const [activeTab, setActiveTab] = useState("updates");

  return (
    <Layout>
      <SEOHead
        title="DODD Resources | Updates, Forms & Compliance"
        description="Stay current with Ohio DODD regulatory updates, access official forms, and track compliance requirements all in one place."
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-red-500/10 rounded-2xl p-6 md:p-8 border border-amber-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-amber-500/20">
                <Bell className="h-8 w-8 text-amber-600" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">DODD Resources</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">Updates, Forms & Tools</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Your central hub for Ohio DODD regulatory updates, official forms, and compliance tracking.
              Stay informed and prepared for every review.
            </p>
          </div>
        </motion.div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {QUICK_LINKS.map((link, idx) => {
            const Icon = link.icon;
            return (
              <motion.a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="block"
              >
                <Card className="hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer h-full">
                  <CardContent className="pt-4 pb-4 flex items-center gap-3">
                    <Icon className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium">{link.name}</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground ml-auto" />
                  </CardContent>
                </Card>
              </motion.a>
            );
          })}
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full max-w-md sm:grid sm:grid-cols-2">
            <TabsTrigger value="updates" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <Bell className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Updates
            </TabsTrigger>
            <TabsTrigger value="forms" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <FileCheck className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Forms
            </TabsTrigger>
          </TabsList>

          {/* Updates Tab */}
          <TabsContent value="updates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Regulatory Updates Dashboard</CardTitle>
                <CardDescription>
                  Track DODD rule changes, amendments, and compliance deadlines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 rounded-lg bg-blue-500/10">
                    <div className="text-2xl font-bold text-blue-600">0</div>
                    <div className="text-sm text-muted-foreground">Upcoming</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-green-500/10">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-muted-foreground">Effective</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-amber-500/10">
                    <div className="text-2xl font-bold text-amber-600">0</div>
                    <div className="text-sm text-muted-foreground">High Priority</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link to="/dodd-changes">
                    View All Updates <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Forms Tab */}
          <TabsContent value="forms" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FORM_CATEGORIES.map((category, idx) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-all cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-12 rounded-full ${category.color}`} />
                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                          <p className="text-sm text-muted-foreground">{category.count} forms</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileCheck className="h-5 w-5 text-primary" />
                    <span className="font-medium">Access all forms & checklists</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/dodd-forms">
                      Full Forms Library <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
