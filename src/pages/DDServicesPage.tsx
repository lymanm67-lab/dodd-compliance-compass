import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  DollarSign, 
  Flower2,
  BookOpen,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// Waiver summary data
const WAIVER_SUMMARY = [
  {
    id: "io",
    name: "Individual Options (IO)",
    description: "Most comprehensive waiver for individuals with significant support needs",
    annualCap: "No annual cap",
    color: "bg-blue-500",
  },
  {
    id: "levelOne",
    name: "Level One",
    description: "For individuals needing moderate support who live with family",
    annualCap: "$10,000/year",
    color: "bg-green-500",
  },
  {
    id: "self",
    name: "SELF Waiver",
    description: "Maximum choice and control with self-direction",
    annualCap: "Individual budget",
    color: "bg-purple-500",
  },
  {
    id: "selfEmpowered",
    name: "Self-Empowered Life Funding",
    description: "Streamlined option for individuals with lower support needs",
    annualCap: "Up to $5,000/year",
    color: "bg-amber-500",
  },
];

// Billable categories
const BILLABLE_CATEGORIES = [
  { name: "Personal Care", services: 8, icon: "🏠" },
  { name: "Employment", services: 5, icon: "💼" },
  { name: "Transportation", services: 3, icon: "🚗" },
  { name: "Day Services", services: 4, icon: "☀️" },
  { name: "Respite", services: 3, icon: "🌙" },
  { name: "Remote Support", services: 2, icon: "📱" },
];

// LifeCourse domains
const LIFECOURSE_DOMAINS = [
  { name: "Daily Life & Employment", icon: "💼", color: "bg-blue-500/10 text-blue-600" },
  { name: "Community Living", icon: "🏠", color: "bg-green-500/10 text-green-600" },
  { name: "Social & Spirituality", icon: "💜", color: "bg-pink-500/10 text-pink-600" },
  { name: "Healthy Living", icon: "❤️", color: "bg-red-500/10 text-red-600" },
  { name: "Safety & Security", icon: "🛡️", color: "bg-amber-500/10 text-amber-600" },
  { name: "Citizenship & Advocacy", icon: "⭐", color: "bg-purple-500/10 text-purple-600" },
];

export default function DDServicesPage() {
  const [activeTab, setActiveTab] = useState("waivers");

  return (
    <Layout>
      <SEOHead
        title="DD Services Guide | Waivers, Billables & LifeCourse"
        description="Comprehensive guide to Ohio DD services including waiver comparison, billable services, and the LifeCourse framework for person-centered planning."
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-emerald-500/10 rounded-2xl p-6 md:p-8 border border-primary/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-primary/20">
                <BookOpen className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">DD Services Guide</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">Waivers, Billables & LifeCourse</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Everything you need to understand Ohio's developmental disabilities service system, 
              from waiver eligibility to billable services and person-centered planning.
            </p>
          </div>
        </motion.div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="waivers" className="gap-2">
              <FileText className="h-4 w-4" />
              Waivers
            </TabsTrigger>
            <TabsTrigger value="billables" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Billables
            </TabsTrigger>
            <TabsTrigger value="lifecourse" className="gap-2">
              <Flower2 className="h-4 w-4" />
              LifeCourse
            </TabsTrigger>
          </TabsList>

          {/* Waivers Tab */}
          <TabsContent value="waivers" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              {WAIVER_SUMMARY.map((waiver, idx) => (
                <motion.div
                  key={waiver.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-12 rounded-full ${waiver.color}`} />
                        <div>
                          <CardTitle className="text-lg">{waiver.name}</CardTitle>
                          <Badge variant="outline" className="mt-1">{waiver.annualCap}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{waiver.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <span className="font-medium">Need detailed comparison?</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/waiver-comparison">
                      Full Comparison Tool <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billables Tab */}
          <TabsContent value="billables" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BILLABLE_CATEGORIES.map((category, idx) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link to={`/billable-services?category=${encodeURIComponent(category.name)}`}>
                    <Card className="hover:shadow-lg transition-all hover:border-primary/30 cursor-pointer h-full">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">{category.icon}</span>
                          <div>
                            <h3 className="font-semibold">{category.name}</h3>
                            <p className="text-sm text-muted-foreground">{category.services} services</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>

            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                    <span className="font-medium">Explore revenue opportunities</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/billable-services">
                      Full Services Guide <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LifeCourse Tab */}
          <TabsContent value="lifecourse" className="space-y-6">
            <Card className="bg-gradient-to-br from-pink-500/5 to-purple-500/5 border-purple-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flower2 className="h-5 w-5 text-purple-500" />
                  Charting the LifeCourse Framework
                </CardTitle>
                <CardDescription>
                  A person-centered framework for life planning across all stages and domains
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LIFECOURSE_DOMAINS.map((domain, idx) => (
                <motion.div
                  key={domain.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${domain.color}`}>
                          <span className="text-xl">{domain.icon}</span>
                        </div>
                        <span className="font-medium text-sm">{domain.name}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <Card className="bg-purple-500/5 border-purple-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Flower2 className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">Explore all planning tools</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/lifecourse">
                      Full LifeCourse Guide <ArrowRight className="ml-2 h-4 w-4" />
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
