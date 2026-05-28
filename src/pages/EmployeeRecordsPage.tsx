import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Plus, Search, FileText, Phone, Mail, MapPin, Calendar, Briefcase, Edit, Eye, Upload, Activity, ArrowLeft } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";
import { EmployeeActivityPanel } from "@/components/employees/EmployeeActivityPanel";
import { UploadRosterButton, type ParsedEmployee } from "@/components/employees/UploadRosterButton";
import { W4ImportButton, type W4ExtractedData } from "@/components/employees/W4ImportButton";

const emptyForm = {
  firstName: "", lastName: "", email: "", phone: "",
  department: "", position: "", hireDate: "", location: "",
  payRate: "", payType: "Hourly", status: "Active", employmentType: "Full-Time",
  address: "", city: "", state: "", zip: "",
  ssnMasked: "", filingStatus: "", dependentsAmount: "", extraWithholding: "",
};
type FormState = typeof emptyForm;

const EMPLOYEES_STORAGE_KEY = "employee_records_v1";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: "active" | "inactive" | "onboarding" | "terminated";
  hireDate: string;
  location: string;
  manager: string;
}

const sampleEmployees: Employee[] = [
  { id: "1", firstName: "Maria", lastName: "Gonzalez", email: "maria@agency.com", phone: "(614) 555-0101", department: "Direct Care", position: "DSP Lead", status: "active", hireDate: "2024-03-15", location: "Columbus HQ", manager: "Sarah Johnson" },
  { id: "2", firstName: "James", lastName: "Williams", email: "james@agency.com", phone: "(614) 555-0102", department: "Direct Care", position: "DSP", status: "active", hireDate: "2024-06-01", location: "Columbus HQ", manager: "Maria Gonzalez" },
  { id: "3", firstName: "Aisha", lastName: "Patel", email: "aisha@agency.com", phone: "(614) 555-0103", department: "Administration", position: "QA Lead", status: "active", hireDate: "2023-11-20", location: "Cleveland Office", manager: "Sarah Johnson" },
  { id: "4", firstName: "David", lastName: "Chen", email: "david@agency.com", phone: "(614) 555-0104", department: "Direct Care", position: "DSP", status: "onboarding", hireDate: "2026-04-01", location: "Columbus HQ", manager: "Maria Gonzalez" },
  { id: "5", firstName: "Lisa", lastName: "Thompson", email: "lisa@agency.com", phone: "(614) 555-0105", department: "Finance", position: "Billing Specialist", status: "active", hireDate: "2024-01-10", location: "Columbus HQ", manager: "Sarah Johnson" },
];

const statusColors: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  inactive: "bg-muted text-muted-foreground",
  onboarding: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  terminated: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function EmployeeRecordsPage() {
  const { liveMode, setLiveMode } = useLiveMode("livedemo:employee-records");
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [liveEmployees, setLiveEmployees] = useState<Employee[]>(() => {
    try {
      const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Employee[]) : [];
    } catch { return []; }
  });
  const [form, setForm] = useState<FormState>(emptyForm);
  const updateForm = (patch: Partial<FormState>) => setForm(prev => ({ ...prev, ...patch }));

  // Auto-open Add Employee dialog when coming from the portal
  useEffect(() => {
    if (searchParams.get("action") === "add") {
      setShowAddDialog(true);
    }
  }, [searchParams]);

  const handleW4 = (d: W4ExtractedData) => {
    updateForm({
      firstName: d.firstName ?? form.firstName,
      lastName: d.lastName ?? form.lastName,
      address: d.address ?? form.address,
      city: d.city ?? form.city,
      state: d.state ?? form.state,
      zip: d.zip ?? form.zip,
      ssnMasked: d.ssnMasked ?? form.ssnMasked,
      filingStatus: d.filingStatus ?? form.filingStatus,
      dependentsAmount: d.dependentsAmount != null ? String(d.dependentsAmount) : form.dependentsAmount,
      extraWithholding: d.extraWithholding != null ? String(d.extraWithholding) : form.extraWithholding,
    });
  };

  const handleSave = () => {
    if (!form.firstName || !form.lastName) {
      toast.error("First and last name are required");
      return;
    }
    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      department: form.department || "Direct Care",
      position: form.position || "DSP",
      status: (form.status.toLowerCase() === "active" ? "active" : form.status.toLowerCase() === "terminated" ? "terminated" : "onboarding") as Employee["status"],
      hireDate: form.hireDate || new Date().toISOString().slice(0, 10),
      location: form.location || [form.city, form.state].filter(Boolean).join(", "),
      manager: "",
    };
    setEmployees(prev => [...prev, newEmp]);
    setForm(emptyForm);
    setShowAddDialog(false);
    toast.success("Employee added successfully");
  };

  useEffect(() => {
    try { localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(liveEmployees)); } catch {}
  }, [liveEmployees]);

  const employees = liveMode ? liveEmployees : sampleEmployees;
  const setEmployees = (updater: Employee[] | ((prev: Employee[]) => Employee[])) => {
    if (!liveMode) {
      toast.info("Switch to Live mode to save changes");
      return;
    }
    setLiveEmployees(prev => typeof updater === "function" ? (updater as any)(prev) : updater);
  };

  const filtered = employees.filter(e => {
    const matchesSearch = `${e.firstName} ${e.lastName} ${e.email} ${e.position}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = filterDept === "all" || e.department === filterDept;
    return matchesSearch && matchesDept;
  });

  const departments = [...new Set(employees.map(e => e.department))];

  const handleImport = (rows: ParsedEmployee[]) => {
    const mapped: Employee[] = rows.map((r, i) => ({
      id: `imp-${Date.now()}-${i}`,
      firstName: r.firstName || "",
      lastName: r.lastName || "",
      email: r.email || "",
      phone: r.phone || "",
      department: r.department || "Direct Care",
      position: r.position || r.role || "DSP",
      status: "active",
      hireDate: r.hireDate || new Date().toISOString().slice(0, 10),
      location: r.location || "",
      manager: "",
    }));
    setEmployees(prev => [...prev, ...mapped]);
  };

  return (
    <>
      {!liveMode && <DemoDataBadge className="mb-4" />}
      <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-7xl">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to="/agency/zions-caregivers"><ArrowLeft className="h-4 w-4 mr-1" />Back to Demo</Link>
        </Button>


        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
              <Users className="h-7 w-7 text-primary" />
              Employee Records
            </h1>
            <p className="text-muted-foreground mt-1">Centralized employee profiles, job history & document management</p>
          </div>
          <div className="flex items-center gap-3">
            <LiveDemoToggle storageKey="livedemo:employee-records" value={liveMode} onChange={setLiveMode} />
            <UploadRosterButton onImport={handleImport} />
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Employee</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
                <DialogDescription>Use this to add a brand-new caregiver to the agency roster. Import a W-4 to auto-fill name, address, and withholding fields. (For an existing caregiver's shift profile, go back to the Employee Portal wizard.)</DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2 mt-2">
                <div className="text-xs text-muted-foreground">
                  Upload an IRS Form W-4 (PDF or image) to auto-populate fields below.
                </div>
                <W4ImportButton onExtracted={handleW4} />
              </div>

              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>First Name</Label><Input placeholder="First name" value={form.firstName} onChange={e => updateForm({ firstName: e.target.value })} /></div>
                  <div><Label>Last Name</Label><Input placeholder="Last name" value={form.lastName} onChange={e => updateForm({ lastName: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Email</Label><Input type="email" placeholder="employee@agency.com" value={form.email} onChange={e => updateForm({ email: e.target.value })} /></div>
                  <div><Label>Phone</Label><Input placeholder="(614) 555-0000" value={form.phone} onChange={e => updateForm({ phone: e.target.value })} /></div>
                </div>

                {/* W-4 derived address */}
                <div><Label>Street Address</Label><Input placeholder="123 Main St" value={form.address} onChange={e => updateForm({ address: e.target.value })} /></div>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>City</Label><Input value={form.city} onChange={e => updateForm({ city: e.target.value })} /></div>
                  <div><Label>State</Label><Input value={form.state} onChange={e => updateForm({ state: e.target.value })} /></div>
                  <div><Label>ZIP</Label><Input value={form.zip} onChange={e => updateForm({ zip: e.target.value })} /></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Department</Label>
                    <Select value={form.department} onValueChange={v => updateForm({ department: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label>Position</Label><Input placeholder="Job title" value={form.position} onChange={e => updateForm({ position: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Hire Date</Label><Input type="date" value={form.hireDate} onChange={e => updateForm({ hireDate: e.target.value })} /></div>
                  <div><Label>Location</Label><Input placeholder="Office location" value={form.location} onChange={e => updateForm({ location: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Pay Rate</Label><Input type="number" step="0.01" placeholder="e.g. 18.50" value={form.payRate} onChange={e => updateForm({ payRate: e.target.value })} /></div>
                  <div><Label>Pay Type</Label>
                    <Select value={form.payType} onValueChange={v => updateForm({ payType: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hourly">Hourly</SelectItem>
                        <SelectItem value="Salary">Salary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Status</Label>
                    <Select value={form.status} onValueChange={v => updateForm({ status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="On Leave">On Leave</SelectItem>
                        <SelectItem value="Terminated">Terminated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Employment Type</Label>
                    <Select value={form.employmentType} onValueChange={v => updateForm({ employmentType: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-Time">Full-Time</SelectItem>
                        <SelectItem value="Part-Time">Part-Time</SelectItem>
                        <SelectItem value="Contractor">Contractor</SelectItem>
                        <SelectItem value="PRN">PRN</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* W-4 tax withholding fields */}
                <div className="rounded-md border border-border p-3 space-y-3">
                  <p className="text-sm font-medium text-foreground">W-4 Tax Withholding</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>SSN (masked)</Label><Input placeholder="XXX-XX-1234" value={form.ssnMasked} onChange={e => updateForm({ ssnMasked: e.target.value })} /></div>
                    <div><Label>Filing Status</Label>
                      <Select value={form.filingStatus} onValueChange={v => updateForm({ filingStatus: v })}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Single">Single</SelectItem>
                          <SelectItem value="Married filing jointly">Married filing jointly</SelectItem>
                          <SelectItem value="Head of household">Head of household</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Dependents Amount ($)</Label><Input type="number" step="0.01" value={form.dependentsAmount} onChange={e => updateForm({ dependentsAmount: e.target.value })} /></div>
                    <div><Label>Extra Withholding ($)</Label><Input type="number" step="0.01" value={form.extraWithholding} onChange={e => updateForm({ extraWithholding: e.target.value })} /></div>
                  </div>
                </div>

                <Button onClick={handleSave}>Save Employee</Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>



        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Employees", value: employees.length, color: "text-primary" },
            { label: "Active", value: employees.filter(e => e.status === "active").length, color: "text-emerald-400" },
            { label: "Onboarding", value: employees.filter(e => e.status === "onboarding").length, color: "text-amber-400" },
            { label: "Departments", value: departments.length, color: "text-violet-400" },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border">
              <CardContent className="p-4">
                <p className="text-sm text-foreground">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Employee Table */}
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Hire Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(emp => (
                  <TableRow key={emp.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-muted-foreground">{emp.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{emp.department}</TableCell>
                    <TableCell className="text-muted-foreground">{emp.position}</TableCell>
                    <TableCell><Badge variant="outline" className={statusColors[emp.status]}>{emp.status}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{emp.hireDate}</TableCell>
                    <TableCell className="text-muted-foreground">{emp.location}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedEmployee(emp)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Employee Detail Dialog */}
        <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
          <DialogContent className="max-w-2xl">
            {selectedEmployee && (
              <>
                <DialogHeader>
                  <DialogTitle>{selectedEmployee.firstName} {selectedEmployee.lastName}</DialogTitle>
                  <DialogDescription>{selectedEmployee.position} — {selectedEmployee.department}</DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="activity">
                  <TabsList>
                    <TabsTrigger value="activity"><Activity className="h-3.5 w-3.5 mr-1" />Activity</TabsTrigger>
                    <TabsTrigger value="info">Profile</TabsTrigger>
                    <TabsTrigger value="history">Job History</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                  </TabsList>
                  <TabsContent value="activity" className="mt-4">
                    <EmployeeActivityPanel
                      employeeName={`${selectedEmployee.firstName} ${selectedEmployee.lastName}`}
                      employeeEmail={selectedEmployee.email}
                    />
                  </TabsContent>
                  <TabsContent value="info" className="space-y-3 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { icon: Mail, label: "Email", value: selectedEmployee.email },
                        { icon: Phone, label: "Phone", value: selectedEmployee.phone },
                        { icon: MapPin, label: "Location", value: selectedEmployee.location },
                        { icon: Calendar, label: "Hire Date", value: selectedEmployee.hireDate },
                        { icon: Briefcase, label: "Manager", value: selectedEmployee.manager },
                        { icon: Users, label: "Department", value: selectedEmployee.department },
                      ].map(item => (
                        <div key={item.label} className="flex items-center gap-2">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">{item.label}</p>
                            <p className="text-sm text-foreground">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  <TabsContent value="history" className="mt-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Briefcase className="h-4 w-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{selectedEmployee.position}</p>
                          <p className="text-xs text-muted-foreground">{selectedEmployee.hireDate} — Present</p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="documents" className="mt-4">
                    <div className="space-y-3">
                      {["I-9 Verification", "W-4 Form", "Background Check", "Training Certificates"].map(doc => (
                        <div key={doc} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-foreground">{doc}</span>
                          </div>
                          <Button variant="ghost" size="sm"><Upload className="h-3 w-3 mr-1" />Upload</Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
