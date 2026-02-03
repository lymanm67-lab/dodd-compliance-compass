import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Globe, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Users,
  TrendingUp,
  ExternalLink
} from "lucide-react";
import { 
  STATE_CONFIGS, 
  STATES_LIST,
  getActiveStates, 
  getComingSoonStates, 
  getPlannedStates,
  type StateConfig 
} from "@/constants/stateConfigs";

export default function AdminMultiStatePage() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const activeStates = getActiveStates();
  const comingSoonStates = getComingSoonStates();
  const plannedStates = getPlannedStates();

  const filteredStates = STATES_LIST.filter(state =>
    state.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    state.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: StateConfig["status"]) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 text-white">Active</Badge>;
      case "coming_soon":
        return <Badge className="bg-amber-500 text-white">Coming Soon</Badge>;
      case "planned":
        return <Badge variant="secondary">Planned</Badge>;
      case "researching":
        return <Badge variant="outline">Researching</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-3">
              <Globe className="h-8 w-8 text-sky-500" />
              Multi-State Expansion
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage state rollout, waitlists, and regulatory configurations
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeStates.length}</p>
                  <p className="text-xs text-muted-foreground">Active States</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{comingSoonStates.length}</p>
                  <p className="text-xs text-muted-foreground">Coming Soon</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{plannedStates.length}</p>
                  <p className="text-xs text-muted-foreground">Planned</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-sky-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{STATES_LIST.length}</p>
                  <p className="text-xs text-muted-foreground">Total States</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <Input
              placeholder="Search states by name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </CardContent>
        </Card>

        {/* States Table */}
        <Card>
          <CardHeader>
            <CardTitle>State Configurations</CardTitle>
            <CardDescription>
              Regulatory configurations and expansion status for each state
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>State</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Regulatory Body</TableHead>
                    <TableHead>Admin Code</TableHead>
                    <TableHead className="text-center">Similarity</TableHead>
                    <TableHead>Waitlist</TableHead>
                    <TableHead>Launch Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStates.map((state) => (
                    <TableRow key={state.code}>
                      <TableCell>
                        <div className="font-semibold">{state.name}</div>
                        <div className="text-xs text-muted-foreground">{state.code}</div>
                      </TableCell>
                      <TableCell>{getStatusBadge(state.status)}</TableCell>
                      <TableCell>
                        <div className="text-sm">{state.regulatoryAcronym}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {state.regulatoryBody}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-mono">{state.adminCodePrefix}</div>
                        <div className="text-xs text-muted-foreground">{state.adminCodeName}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        {state.similarityToOhio && (
                          <Badge variant={state.similarityToOhio >= 70 ? "default" : "secondary"}>
                            {state.similarityToOhio}%
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {state.waitlistCount !== undefined ? (
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>{state.waitlistCount}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {state.launchDate ? (
                          <span className="text-sm">{state.launchDate}</span>
                        ) : (
                          <span className="text-muted-foreground">TBD</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Features by State */}
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STATES_LIST.filter(s => s.features && s.features.length > 0).map((state) => (
            <Card key={state.code}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{state.name} ({state.code})</CardTitle>
                  {getStatusBadge(state.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {state.features?.map((feature, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
                {state.notes && (
                  <p className="text-xs text-muted-foreground mt-3 italic">
                    {state.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Links */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link to="/start-agency">
                <Button variant="outline" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  View Public Expansion Page
                </Button>
              </Link>
              <Link to="/provider-types">
                <Button variant="outline" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Provider Types Page
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
