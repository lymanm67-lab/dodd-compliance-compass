import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Plus, 
  ExternalLink, 
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  CalendarDays,
  Building2,
  FileText,
  GraduationCap
} from "lucide-react";
import { useODJFSCompliance, ODJFSComplianceEvent } from "@/hooks/useODJFSCompliance";
import { format, differenceInDays, isAfter, isBefore, startOfDay } from "date-fns";
import { ODHODJFSDemoBanner } from "@/components/compliance/ODHODJFSDemoBanner";
import { ODHODJFSEducation } from "@/components/compliance/ODHODJFSEducation";
import { DEMO_ODJFS_EVENTS } from "@/data/odhOdjfsDemoData";

export default function ODJFSCompliancePage() {
  const { 
    events, 
    isLoading, 
    stats, 
    addEvent,
    markComplete, 
    initializeCalendar,
    eventTypes,
    agencySources
  } = useODJFSCompliance();
  
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [formData, setFormData] = useState({
    event_type: '',
    event_name: '',
    description: '',
    agency_source: '',
    due_date: '',
    recurrence_pattern: '',
    related_url: '',
    notes: '',
  });

  const handleAddEvent = () => {
    addEvent.mutate({
      event_type: formData.event_type,
      event_name: formData.event_name,
      description: formData.description || null,
      agency_source: formData.agency_source,
      due_date: formData.due_date,
      completed_date: null,
      status: 'upcoming',
      recurrence_pattern: formData.recurrence_pattern || null,
      reminder_days: [30, 14, 7, 1],
      last_reminder_sent: null,
      related_url: formData.related_url || null,
      document_path: null,
      notes: formData.notes || null,
    }, {
      onSuccess: () => {
        setIsAddDialogOpen(false);
        setFormData({
          event_type: '',
          event_name: '',
          description: '',
          agency_source: '',
          due_date: '',
          recurrence_pattern: '',
          related_url: '',
          notes: '',
        });
      },
    });
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'reporting_deadline': return <FileText className="h-4 w-4" />;
      case 'renewal': return <Calendar className="h-4 w-4" />;
      case 'audit': return <AlertTriangle className="h-4 w-4" />;
      case 'training': return <GraduationCap className="h-4 w-4" />;
      case 'certification': return <CheckCircle2 className="h-4 w-4" />;
      default: return <CalendarDays className="h-4 w-4" />;
    }
  };

  const getEventTypeColor = (type: string) => {
    const config = eventTypes.find(t => t.id === type);
    return config?.color || 'bg-gray-500';
  };

  const getAgencyBadge = (source: string) => {
    const config = agencySources.find(a => a.id === source);
    if (!config) return null;
    return <Badge variant="outline" className={`${config.color} text-xs`}>{config.id}</Badge>;
  };

  const getStatusIndicator = (event: ODJFSComplianceEvent) => {
    const today = startOfDay(new Date());
    const dueDate = new Date(event.due_date);
    const daysUntil = differenceInDays(dueDate, today);
    
    if (event.status === 'completed') {
      return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="h-3 w-3 mr-1" /> Complete</Badge>;
    }
    if (daysUntil < 0) {
      return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" /> Overdue</Badge>;
    }
    if (daysUntil <= 7) {
      return <Badge className="bg-red-100 text-red-800"><Clock className="h-3 w-3 mr-1" /> {daysUntil}d</Badge>;
    }
    if (daysUntil <= 14) {
      return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" /> {daysUntil}d</Badge>;
    }
    return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" /> {daysUntil}d</Badge>;
  };

  // Filter events based on tab
  const filteredEvents = events.filter(event => {
    if (activeTab === 'all') return true;
    if (activeTab === 'overdue') {
      return event.status !== 'completed' && isBefore(new Date(event.due_date), new Date());
    }
    if (activeTab === 'upcoming') {
      return event.status !== 'completed' && isAfter(new Date(event.due_date), new Date());
    }
    if (activeTab === 'completed') {
      return event.status === 'completed';
    }
    return event.agency_source === activeTab;
  }).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  return (
    <AppLayout>
      <SEOHead
        title="ODJFS Compliance Calendar | FocusOS"
        description="Track Ohio ODJFS, ODH, and ODM compliance deadlines, reporting requirements, and certifications"
      />
      
      <div className="container max-w-6xl py-6 space-y-6">
        {/* Demo Mode Banner */}
        <ODHODJFSDemoBanner
          module="odjfs"
          isDemoActive={isDemoMode}
          onLoadDemo={() => setIsDemoMode(true)}
          onClearDemo={() => setIsDemoMode(false)}
          stats={isDemoMode ? { events: DEMO_ODJFS_EVENTS.length } : undefined}
        />

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              Ohio Compliance Calendar
            </h1>
            <p className="text-muted-foreground">
              Track ODJFS, ODH, ODM, and CAQH compliance deadlines
            </p>
          </div>
          
          <div className="flex gap-2">
            {events.length === 0 && (
              <Button onClick={() => initializeCalendar.mutate()} variant="secondary">
                <Sparkles className="h-4 w-4 mr-2" />
                Auto-Populate Calendar
              </Button>
            )}
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add Compliance Event</DialogTitle>
                  <DialogDescription>
                    Track a new compliance deadline or requirement
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Event Type</Label>
                      <Select
                        value={formData.event_type}
                        onValueChange={(v) => setFormData({ ...formData, event_type: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {eventTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Agency</Label>
                      <Select
                        value={formData.agency_source}
                        onValueChange={(v) => setFormData({ ...formData, agency_source: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select agency" />
                        </SelectTrigger>
                        <SelectContent>
                          {agencySources.map((agency) => (
                            <SelectItem key={agency.id} value={agency.id}>
                              {agency.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Event Name</Label>
                    <Input
                      value={formData.event_name}
                      onChange={(e) => setFormData({ ...formData, event_name: e.target.value })}
                      placeholder="e.g., Annual License Renewal"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Details about this requirement..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Due Date</Label>
                      <Input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Recurrence</Label>
                      <Select
                        value={formData.recurrence_pattern}
                        onValueChange={(v) => setFormData({ ...formData, recurrence_pattern: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="One-time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">One-time</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="annually">Annually</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Related URL</Label>
                    <Input
                      value={formData.related_url}
                      onChange={(e) => setFormData({ ...formData, related_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddEvent} 
                    disabled={!formData.event_name || !formData.event_type || !formData.agency_source || !formData.due_date}
                  >
                    Add Event
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Events</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
                <p className="text-xs text-muted-foreground">Overdue</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{stats.dueSoon}</p>
                <p className="text-xs text-muted-foreground">Due Soon</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.upcoming}</p>
                <p className="text-xs text-muted-foreground">Upcoming</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{stats.completedThisMonth}</p>
                <p className="text-xs text-muted-foreground">Done This Month</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Compliance Events</CardTitle>
                <CardDescription>
                  All tracked deadlines and requirements
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-4 flex-wrap h-auto">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="overdue" className="text-red-600">Overdue</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="ODH">ODH</TabsTrigger>
                <TabsTrigger value="ODJFS">ODJFS</TabsTrigger>
                <TabsTrigger value="ODM">ODM</TabsTrigger>
              </TabsList>
              
              <TabsContent value={activeTab}>
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="font-medium mb-1">No events found</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {events.length === 0 ? 'Initialize your compliance calendar to get started' : 'No events match this filter'}
                    </p>
                    {events.length === 0 && (
                      <Button onClick={() => initializeCalendar.mutate()}>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Auto-Populate Standard Events
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                      >
                        <div className={`p-2 rounded-lg text-white ${getEventTypeColor(event.event_type)}`}>
                          {getEventIcon(event.event_type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h4 className="font-medium">{event.event_name}</h4>
                            {getAgencyBadge(event.agency_source)}
                            {event.recurrence_pattern && (
                              <Badge variant="outline" className="text-xs">
                                {event.recurrence_pattern}
                              </Badge>
                            )}
                          </div>
                          
                          {event.description && (
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                              {event.description}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Due: {format(new Date(event.due_date), 'MMM d, yyyy')}</span>
                            {event.related_url && (
                              <a 
                                href={event.related_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-primary hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Resource
                              </a>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          {getStatusIndicator(event)}
                          {event.status !== 'completed' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => markComplete.mutate(event.id)}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Ohio Agency Portals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <a
                href="https://jfs.ohio.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Building2 className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-sm">ODJFS</p>
                  <p className="text-xs text-muted-foreground">Job & Family Services</p>
                </div>
              </a>
              
              <a
                href="https://odh.ohio.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Building2 className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-sm">ODH</p>
                  <p className="text-xs text-muted-foreground">Department of Health</p>
                </div>
              </a>
              
              <a
                href="https://medicaid.ohio.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Building2 className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="font-medium text-sm">ODM</p>
                  <p className="text-xs text-muted-foreground">Department of Medicaid</p>
                </div>
              </a>
              
              <a
                href="https://proview.caqh.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Building2 className="h-5 w-5 text-teal-600" />
                <div>
                  <p className="font-medium text-sm">CAQH ProView</p>
                  <p className="text-xs text-muted-foreground">Credentialing Portal</p>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
