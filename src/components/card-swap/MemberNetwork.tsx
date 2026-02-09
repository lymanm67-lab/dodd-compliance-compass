import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMemberConnections } from "@/hooks/useMemberConnections";
import { usePublicBusinessCard } from "@/hooks/useBusinessCard";
import { useAuth } from "@/hooks/useAuth";
import {
  Network,
  UserPlus,
  UserCheck,
  UserX,
  Clock,
  Loader2,
  Users,
  Building2,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { DemoConnection } from "@/data/demoFocusOSConnectData";
import { ContactActionButtons } from "./ContactActionButtons";
import { NetworkInviteDialog } from "./NetworkInviteDialog";

interface ConnectionCardProps {
  connection: any;
  type: "received" | "sent" | "connected";
  onAccept?: () => void;
  onDecline?: () => void;
  onRemove?: () => void;
  isDemoMode?: boolean;
}

function ConnectionCard({ 
  connection, 
  type,
  onAccept,
  onDecline,
  onRemove,
  isDemoMode,
}: ConnectionCardProps) {
  const { user } = useAuth();
  const otherUserId = connection.requester_id === user?.id 
    ? connection.recipient_id 
    : connection.requester_id;
  
  const { data: fetchedCard, isLoading } = usePublicBusinessCard(isDemoMode ? undefined : otherUserId);
  
  // In demo mode, use the card from the connection object
  const card = isDemoMode ? connection.card : fetchedCard;

  if (!isDemoMode && isLoading) {
    return (
      <div className="p-4 rounded-lg border bg-card animate-pulse">
        <div className="h-5 bg-muted rounded w-1/3 mb-2" />
        <div className="h-4 bg-muted rounded w-1/4" />
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors">
      <div className="flex-1 min-w-0">
        <h3 className="font-medium">
          {card?.full_name || "Unknown User"}
        </h3>
        {card?.title && (
          <p className="text-sm text-muted-foreground">{card.title}</p>
        )}
        {card?.company && (
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <Building2 className="h-3 w-3" />
            {card.company}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          {type === "connected" && connection.connected_at
            ? `Connected ${format(new Date(connection.connected_at), "MMM d, yyyy")}`
            : `Requested ${format(new Date(connection.created_at), "MMM d, yyyy")}`}
        </p>
        {connection.message && type === "received" && (
          <p className="text-sm mt-2 p-2 bg-muted rounded">
            "{connection.message}"
          </p>
        )}
        {/* Quick connect buttons for accepted connections */}
        {type === "connected" && card && (
          <div className="mt-2">
            <ContactActionButtons
              phone={card.phone}
              email={card.email}
              zoomLink={(card as any).zoom_link}
              teamsLink={(card as any).teams_link}
              whatsappNumber={(card as any).whatsapp_number}
              compact
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 ml-4">
        {type === "received" && !isDemoMode && (
          <>
            <Button size="sm" onClick={onAccept}>
              <UserCheck className="h-4 w-4 mr-1" />
              Accept
            </Button>
            <Button size="sm" variant="outline" onClick={onDecline}>
              <UserX className="h-4 w-4" />
            </Button>
          </>
        )}
        {type === "received" && isDemoMode && (
          <Badge variant="secondary">Demo</Badge>
        )}
        {type === "sent" && (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )}
        {type === "connected" && !isDemoMode && (
          <Button size="sm" variant="ghost" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

interface MemberNetworkProps {
  isDemoMode?: boolean;
  demoAccepted?: DemoConnection[];
  demoPendingReceived?: DemoConnection[];
  demoPendingSent?: DemoConnection[];
}

export function MemberNetwork({ 
  isDemoMode, 
  demoAccepted, 
  demoPendingReceived, 
  demoPendingSent 
}: MemberNetworkProps) {
  const { 
    pendingReceived: realPendingReceived, 
    pendingSent: realPendingSent, 
    acceptedConnections: realAcceptedConnections,
    isLoading,
    acceptRequest,
    declineRequest,
    removeConnection,
  } = useMemberConnections();

  // Use demo data in demo mode
  const pendingReceived = isDemoMode && demoPendingReceived ? demoPendingReceived : realPendingReceived;
  const pendingSent = isDemoMode && demoPendingSent ? demoPendingSent : realPendingSent;
  const acceptedConnections = isDemoMode && demoAccepted ? demoAccepted : realAcceptedConnections;

  if (!isDemoMode && isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const totalConnections = acceptedConnections.length;
  const totalPending = pendingReceived.length + pendingSent.length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Member Network
          </CardTitle>
          <CardDescription className="mt-1.5">
            {totalConnections} connection{totalConnections !== 1 ? "s" : ""}
            {totalPending > 0 && ` • ${totalPending} pending`}
          </CardDescription>
        </div>
        <NetworkInviteDialog isDemoMode={isDemoMode} />
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="connections">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="connections" className="relative">
              <Users className="h-4 w-4 mr-2" />
              Connections
              {acceptedConnections.length > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                  {acceptedConnections.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="received" className="relative">
              <UserPlus className="h-4 w-4 mr-2" />
              Received
              {pendingReceived.length > 0 && (
                <Badge variant="default" className="ml-2 h-5 px-1.5">
                  {pendingReceived.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent">
              <Clock className="h-4 w-4 mr-2" />
              Sent
              {pendingSent.length > 0 && (
                <Badge variant="outline" className="ml-2 h-5 px-1.5">
                  {pendingSent.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="connections" className="mt-4">
            {acceptedConnections.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No connections yet.</p>
                <p className="text-sm mt-1">
                  Scan cards and connect with other app users!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {acceptedConnections.map((connection) => (
                  <ConnectionCard
                    key={connection.id}
                    connection={connection}
                    type="connected"
                    onRemove={() => removeConnection(connection.id)}
                    isDemoMode={isDemoMode}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="received" className="mt-4">
            {pendingReceived.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No pending requests.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReceived.map((connection) => (
                  <ConnectionCard
                    key={connection.id}
                    connection={connection}
                    type="received"
                    onAccept={() => acceptRequest(connection.id)}
                    onDecline={() => declineRequest(connection.id)}
                    isDemoMode={isDemoMode}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sent" className="mt-4">
            {pendingSent.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No pending requests sent.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingSent.map((connection) => (
                  <ConnectionCard
                    key={connection.id}
                    connection={connection}
                    type="sent"
                    isDemoMode={isDemoMode}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
