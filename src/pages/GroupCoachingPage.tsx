import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { GroupCoachingSessionManager } from "@/components/group-coaching/GroupCoachingSessionManager";
import { useAuth } from "@/hooks/useAuth";
import { Users, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function GroupCoachingPage() {
  const { isAdmin } = useAuth();

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <Helmet>
        <title>Group Coaching Sessions | FocusOS</title>
        <meta name="description" content="Manage and attend group coaching sessions with auto-generated Zoom meeting links." />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {isAdmin ? (
          <GroupCoachingSessionManager />
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Lock className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <h2 className="text-lg font-semibold mb-2">Coming Soon</h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Group coaching sessions are available for Professional+ tier users.
                Check back soon for upcoming sessions and enrollment.
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
