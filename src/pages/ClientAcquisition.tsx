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
        <div>
          <h1 className="text-2xl font-bold">Client Acquisition</h1>
          <p className="text-muted-foreground">
            Post openings, request referrals from County Boards, and manage incoming leads
          </p>
        </div>

        <ClientAcquisitionDashboard />
      </motion.div>
    </HelmetProvider>
  );
}
