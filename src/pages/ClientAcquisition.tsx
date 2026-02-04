import { motion } from "framer-motion";
import { HelmetProvider, Helmet } from "react-helmet-async";
import { ClientAcquisitionDashboard } from "@/components/marketplace/ClientAcquisitionDashboard";

export default function ClientAcquisition() {
  return (
    <HelmetProvider>
      <Helmet>
        <title>Client Acquisition Marketplace | FocusOS</title>
        <meta name="description" content="Find clients for your HCBS agency through capacity listings, referral requests, and lead management." />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Client Acquisition</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Post openings, request referrals, and manage leads
          </p>
        </div>

        <ClientAcquisitionDashboard />
      </motion.div>
    </HelmetProvider>
  );
}
