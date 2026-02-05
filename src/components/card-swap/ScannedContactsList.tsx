import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useScannedContacts, ScannedContact } from "@/hooks/useScannedContacts";
import { useMemberConnections } from "@/hooks/useMemberConnections";
import { useAuth } from "@/hooks/useAuth";
import {
  Users,
  Search,
  MoreVertical,
  Trash2,
  Mail,
  Phone,
  Building2,
  Globe,
  UserPlus,
  Loader2,
  UserCheck,
} from "lucide-react";
import { format } from "date-fns";
import { DemoScannedContact } from "@/data/demoFocusOSConnectData";

interface ScannedContactsListProps {
  isDemoMode?: boolean;
  demoContacts?: DemoScannedContact[];
}

export function ScannedContactsList({ isDemoMode, demoContacts }: ScannedContactsListProps) {
  const { contacts: realContacts, isLoading, deleteContact } = useScannedContacts();
  const { sendRequest, isConnectedWith, hasPendingWith, isSending } = useMemberConnections();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  // Use demo contacts in demo mode
  const contacts = isDemoMode && demoContacts ? demoContacts : realContacts;

  const filteredContacts = contacts.filter(
    (contact) =>
      contact.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConnect = (contact: ScannedContact | DemoScannedContact) => {
    if (isDemoMode) return; // Disable in demo mode
    if (contact.source_user_id) {
      sendRequest({ recipientId: contact.source_user_id });
    }
  };

  if (!isDemoMode && isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Scanned Contacts
        </CardTitle>
        <CardDescription>
          {contacts.length} contact{contacts.length !== 1 ? "s" : ""} saved
        </CardDescription>
      </CardHeader>
      <CardContent>
        {contacts.length > 0 && (
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        )}

        {filteredContacts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {contacts.length === 0 ? (
              <p>No contacts yet. Scan a QR code to add your first contact!</p>
            ) : (
              <p>No contacts match your search.</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredContacts.map((contact) => {
              const isAppUser = !!contact.source_user_id;
              const isConnected = isAppUser && isConnectedWith(contact.source_user_id!);
              const isPending = isAppUser && hasPendingWith(contact.source_user_id!);

              return (
                <div
                  key={contact.id}
                  className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium truncate">{contact.full_name}</h3>
                      {isAppUser && (
                        <Badge variant="secondary" className="text-xs">
                          App User
                        </Badge>
                      )}
                      {isConnected && (
                        <Badge variant="default" className="text-xs bg-emerald-600">
                          <UserCheck className="h-3 w-3 mr-1" />
                          Connected
                        </Badge>
                      )}
                    </div>
                    
                    {contact.title && (
                      <p className="text-sm text-muted-foreground">{contact.title}</p>
                    )}
                    
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      {contact.company && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {contact.company}
                        </span>
                      )}
                      {contact.email && (
                        <a
                          href={`mailto:${contact.email}`}
                          className="flex items-center gap-1 hover:text-primary"
                        >
                          <Mail className="h-3 w-3" />
                          {contact.email}
                        </a>
                      )}
                      {contact.phone && (
                        <a
                          href={`tel:${contact.phone}`}
                          className="flex items-center gap-1 hover:text-primary"
                        >
                          <Phone className="h-3 w-3" />
                          {contact.phone}
                        </a>
                      )}
                      {contact.website && (
                        <a
                          href={contact.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 hover:text-primary"
                        >
                          <Globe className="h-3 w-3" />
                          Website
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground mt-2">
                      Scanned {format(new Date(contact.scanned_at), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    {isAppUser && !isConnected && !isPending && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleConnect(contact)}
                        disabled={isSending}
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Connect
                      </Button>
                    )}
                    {isPending && (
                      <Badge variant="outline">Pending</Badge>
                    )}
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => deleteContact(contact.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
