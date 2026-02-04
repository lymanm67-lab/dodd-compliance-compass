import { Helmet } from "react-helmet-async";
import { AppHeader } from "@/components/AppHeader";
import { ReceiptScanningHero } from "@/components/landing/ReceiptScanningHero";
import { ClosingCTA } from "@/components/landing/ClosingCTA";
import { ObjectionFAQ } from "@/components/landing/ObjectionFAQ";
import { SecurityPrivacyBlock } from "@/components/landing/SecurityPrivacyBlock";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { 
  Receipt, 
  Sparkles, 
  FileText, 
  PieChart, 
  Volume2,
  Building2,
  Car,
  Home,
  Heart
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Receipt,
    title: "Instant Receipt Capture",
    description: "Use your phone camera or upload files. Our AI handles JPG, PNG, and PDF formats."
  },
  {
    icon: Sparkles,
    title: "AI Data Extraction",
    description: "Vendor name, total amount, date, tax, payment method — all extracted automatically with confidence scoring."
  },
  {
    icon: Building2,
    title: "Provider-Specific Categories",
    description: "Pre-built expense categories for Group Homes, NEMT, Home Health, and Day Programs. Your expenses organized your way."
  },
  {
    icon: Volume2,
    title: "Voice-Guided Tax Tips",
    description: "Natural TTS guidance explains which expenses are deductible and what records auditors expect."
  },
  {
    icon: FileText,
    title: "One-Click Reports",
    description: "Generate Profit & Loss, Cash Flow statements, and expense summaries. Export to CSV for your accountant."
  },
  {
    icon: PieChart,
    title: "Visual Analytics",
    description: "See where your money goes with category breakdowns and trend analysis. Spot overspending before it hurts."
  }
];

const providerTypes = [
  { icon: Home, name: "Group Homes", categories: ["Food & Groceries", "Household Supplies", "Home Maintenance"] },
  { icon: Car, name: "NEMT", categories: ["Fuel Costs", "Vehicle Maintenance", "Insurance"] },
  { icon: Heart, name: "Home Health", categories: ["Medical Equipment", "Travel Reimbursement", "PPE"] },
  { icon: Building2, name: "Day Programs", categories: ["Client Activities", "Program Supplies", "Transportation"] },
];

export default function ReceiptScanningLandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>AI Receipt Scanner for HCBS Providers | FocusOS</title>
        <meta 
          name="description" 
          content="Stop manually entering receipts. FocusOS AI scans, extracts, and categorizes expenses for Ohio HCBS agencies. Generate tax-ready P&L and Cash Flow reports instantly."
        />
        <meta name="keywords" content="receipt scanner, expense tracking, HCBS accounting, Medicaid provider finances, healthcare expense management, AI receipt OCR" />
        <link rel="canonical" href="https://dodd-compliance-compass.lovable.app/receipt-scanning" />
      </Helmet>

      <AppHeader />
      
      <main>
        <ReceiptScanningHero />

        {/* Features Section */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4">
                <Sparkles className="h-3 w-3 mr-1" />
                Built for Healthcare Providers
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Financial Management That Actually Works
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Generic accounting software doesn't understand HCBS. FocusOS does.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, idx) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="h-full hover:border-primary/50 transition-colors">
                    <CardContent className="p-6">
                      <feature.icon className="h-10 w-10 text-primary mb-4" />
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Provider Types Section */}
        <section className="py-16">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Categories for Every Provider Type
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Pre-configured expense categories with tax guidance specific to your agency type.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {providerTypes.map((type, idx) => (
                <motion.div
                  key={type.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <type.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-3">{type.name}</h3>
                      <div className="space-y-1">
                        {type.categories.map((cat) => (
                          <Badge key={cat} variant="secondary" className="mr-1 mb-1 text-xs">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Manual Entry Fails */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
                Why Most Expense Systems Fail HCBS Agencies
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-traffic-red/10 border border-traffic-red/30 rounded-xl p-6">
                  <h3 className="font-semibold text-lg mb-4 text-traffic-red">
                    ❌ The Old Way
                  </h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li>• Manual data entry takes hours</li>
                    <li>• Generic categories miss healthcare nuances</li>
                    <li>• No guidance on what's deductible</li>
                    <li>• Receipts get lost in drawers</li>
                    <li>• Reports require accountant expertise</li>
                    <li>• Audit prep becomes a nightmare</li>
                  </ul>
                </div>
                
                <div className="bg-traffic-green/10 border border-traffic-green/30 rounded-xl p-6">
                  <h3 className="font-semibold text-lg mb-4 text-traffic-green">
                    ✓ The FocusOS Way
                  </h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li>• AI extracts data in seconds</li>
                    <li>• Provider-specific categories built-in</li>
                    <li>• Voice guidance on tax implications</li>
                    <li>• Digital storage linked to records</li>
                    <li>• One-click P&L and Cash Flow</li>
                    <li>• Audit-ready documentation always</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SecurityPrivacyBlock />
        <ObjectionFAQ />
        <ClosingCTA />
      </main>

      <Footer />
    </div>
  );
}
