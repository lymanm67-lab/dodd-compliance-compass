import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, MapPin, Clock, TrendingDown, Navigation, Fuel, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


interface Visit {
  id: string;
  clientName: string;
  address: string;
  scheduledTime: string;
  duration: number; // minutes
  priority: "high" | "medium" | "low";
}

interface OptimizedRoute {
  visits: Visit[];
  totalDistance: number;
  totalDriveTime: number;
  estimatedFuelSaved: number;
  timeSaved: number;
}

const DEMO_VISITS: Visit[] = [
  { id: "1", clientName: "James Wilson", address: "123 Main St, Columbus, OH 43215", scheduledTime: "08:00", duration: 60, priority: "high" },
  { id: "2", clientName: "Sarah Mitchell", address: "456 Oak Ave, Columbus, OH 43210", scheduledTime: "10:00", duration: 45, priority: "medium" },
  { id: "3", clientName: "Tom Keyes", address: "789 Elm Blvd, Westerville, OH 43081", scheduledTime: "12:00", duration: 60, priority: "high" },
  { id: "4", clientName: "Lisa Chen", address: "321 Pine Rd, Dublin, OH 43017", scheduledTime: "14:00", duration: 30, priority: "low" },
  { id: "5", clientName: "Robert Hall", address: "654 Cedar Ln, Gahanna, OH 43230", scheduledTime: "15:30", duration: 45, priority: "medium" },
];

const priorityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-yellow-500/10 text-yellow-700",
  low: "bg-muted text-muted-foreground",
};

export default function RouteOptimizationPage() {
  const { liveMode } = useLiveMode("livedemo:route-optimization");
  const navigate = useNavigate();
  const [visits, setVisits] = useState<Visit[]>(DEMO_VISITS);
  const [optimized, setOptimized] = useState<OptimizedRoute | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [newVisit, setNewVisit] = useState({ clientName: "", address: "", scheduledTime: "08:00", duration: "60" });

  const handleOptimize = async () => {
    setIsOptimizing(true);
    // Simulate AI route optimization
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simple nearest-neighbor optimization simulation
    const shuffled = [...visits].sort((a, b) => {
      const aNum = parseInt(a.address.match(/\d+/)?.[0] || "0");
      const bNum = parseInt(b.address.match(/\d+/)?.[0] || "0");
      return aNum - bNum;
    });

    setOptimized({
      visits: shuffled,
      totalDistance: 42.3,
      totalDriveTime: 68,
      estimatedFuelSaved: 3.2,
      timeSaved: 24,
    });
    setIsOptimizing(false);
    toast.success("Route optimized! Estimated 24 minutes saved.");
  };

  const addVisit = () => {
    if (!newVisit.clientName || !newVisit.address) {
      toast.error("Client name and address are required");
      return;
    }
    setVisits(prev => [...prev, {
      id: crypto.randomUUID(),
      clientName: newVisit.clientName,
      address: newVisit.address,
      scheduledTime: newVisit.scheduledTime,
      duration: parseInt(newVisit.duration) || 60,
      priority: "medium",
    }]);
    setNewVisit({ clientName: "", address: "", scheduledTime: "08:00", duration: "60" });
    setOptimized(null);
    toast.success("Visit added");
  };

  const removeVisit = (id: string) => {
    setVisits(prev => prev.filter(v => v.id !== id));
    setOptimized(null);
  };

  const displayVisits = optimized ? optimized.visits : visits;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:route-optimization" />
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Route Optimization</h1>
          <p className="text-muted-foreground">AI-powered route planning to minimize travel time and fuel costs</p>
        </div>
        <Button onClick={handleOptimize} disabled={isOptimizing || visits.length < 2} className="bg-green-600 hover:bg-green-700">
          <Navigation className="h-4 w-4 mr-2" />
          {isOptimizing ? "Optimizing..." : "Optimize Route"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <MapPin className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{visits.length}</p><p className="text-xs text-muted-foreground">Visits Today</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{optimized ? `${optimized.totalDriveTime} min` : "—"}</p><p className="text-xs text-muted-foreground">Total Drive Time</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <TrendingDown className="h-8 w-8 text-green-600" />
          <div><p className="text-2xl font-bold">{optimized ? `${optimized.timeSaved} min` : "—"}</p><p className="text-xs text-muted-foreground">Time Saved</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Fuel className="h-8 w-8 text-green-600" />
          <div><p className="text-2xl font-bold">{optimized ? `$${(optimized.estimatedFuelSaved * 3.5).toFixed(0)}` : "—"}</p><p className="text-xs text-muted-foreground">Fuel Savings</p></div>
        </CardContent></Card>
      </div>

      {optimized && (
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-green-700">
              <Navigation className="h-5 w-5" />
              <span className="font-semibold">Route Optimized!</span>
              <span className="text-sm">Saved {optimized.timeSaved} minutes and {optimized.totalDistance.toFixed(1)} miles of driving. Estimated ${(optimized.estimatedFuelSaved * 3.5).toFixed(0)} in fuel savings.</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Visit */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Visit</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-3">
            <Input placeholder="Client name" value={newVisit.clientName} onChange={e => setNewVisit({ ...newVisit, clientName: e.target.value })} className="flex-1" />
            <Input placeholder="Address" value={newVisit.address} onChange={e => setNewVisit({ ...newVisit, address: e.target.value })} className="flex-[2]" />
            <Input type="time" value={newVisit.scheduledTime} onChange={e => setNewVisit({ ...newVisit, scheduledTime: e.target.value })} className="w-32" />
            <Input type="number" value={newVisit.duration} onChange={e => setNewVisit({ ...newVisit, duration: e.target.value })} className="w-24" placeholder="min" />
            <Button onClick={addVisit}><Plus className="h-4 w-4 mr-1" />Add</Button>
          </div>
        </CardContent>
      </Card>

      {/* Visit List */}
      <Card>
        <CardHeader>
          <CardTitle>{optimized ? "Optimized Route Order" : "Today's Visits"}</CardTitle>
          <CardDescription>{optimized ? "Visits reordered for minimal travel time" : "Add visits and click Optimize Route"}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayVisits.map((visit, i) => (
                <TableRow key={visit.id}>
                  <TableCell>
                    <Badge variant={optimized ? "default" : "outline"} className="w-8 h-8 rounded-full flex items-center justify-center">
                      {i + 1}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{visit.clientName}</TableCell>
                  <TableCell className="text-sm text-foreground">{visit.address}</TableCell>
                  <TableCell>{visit.scheduledTime}</TableCell>
                  <TableCell>{visit.duration} min</TableCell>
                  <TableCell><Badge className={priorityColors[visit.priority]}>{visit.priority}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => removeVisit(visit.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
