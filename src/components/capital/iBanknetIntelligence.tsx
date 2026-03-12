import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Landmark, Search, DollarSign, MapPin, Building, ExternalLink } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const SAMPLE_BANKS = [
  { name: "Huntington National Bank", city: "Columbus", state: "OH", assets: 194_000_000_000, branches: 1000, sbaLoans: 4500, commercialPortfolio: 32_000_000_000, rating: "A+" },
  { name: "KeyBank", city: "Cleveland", state: "OH", assets: 187_000_000_000, branches: 970, sbaLoans: 3200, commercialPortfolio: 28_000_000_000, rating: "A" },
  { name: "Fifth Third Bank", city: "Cincinnati", state: "OH", assets: 211_000_000_000, branches: 1100, sbaLoans: 2800, commercialPortfolio: 35_000_000_000, rating: "A+" },
  { name: "US Bank", city: "Minneapolis", state: "MN", assets: 591_000_000_000, branches: 2300, sbaLoans: 8500, commercialPortfolio: 105_000_000_000, rating: "A+" },
  { name: "PNC Financial", city: "Pittsburgh", state: "PA", assets: 557_000_000_000, branches: 2600, sbaLoans: 6200, commercialPortfolio: 95_000_000_000, rating: "A" },
  { name: "First Federal Savings", city: "Lakewood", state: "OH", assets: 850_000_000, branches: 12, sbaLoans: 45, commercialPortfolio: 120_000_000, rating: "B+" },
  { name: "Civista Bank", city: "Sandusky", state: "OH", assets: 3_200_000_000, branches: 38, sbaLoans: 120, commercialPortfolio: 450_000_000, rating: "A-" },
  { name: "Ohio Valley Bank", city: "Gallipolis", state: "OH", assets: 1_200_000_000, branches: 16, sbaLoans: 85, commercialPortfolio: 180_000_000, rating: "B+" },
];

const formatCurrency = (v: number) => {
  if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(1)}B`;
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(0)}M`;
  return `$${v.toLocaleString()}`;
};

export function IBanknetIntelligence() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [sizeFilter, setSizeFilter] = useState("all");

  const filtered = SAMPLE_BANKS.filter((b) => {
    if (searchTerm && !b.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (stateFilter !== "all" && b.state !== stateFilter) return false;
    if (sizeFilter === "small" && b.assets > 5_000_000_000) return false;
    if (sizeFilter === "mid" && (b.assets < 5_000_000_000 || b.assets > 100_000_000_000)) return false;
    if (sizeFilter === "large" && b.assets < 100_000_000_000) return false;
    return true;
  });

  const chartData = filtered.slice(0, 6).map((b) => ({
    name: b.name.split(" ").slice(0, 2).join(" "),
    sbaLoans: b.sbaLoans,
    assets: b.assets / 1_000_000_000,
  }));

  const states = [...new Set(SAMPLE_BANKS.map((b) => b.state))].sort();

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-blue-500/10">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20">
              <Landmark className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-semibold">Banking Intelligence</h3>
              <p className="text-xs text-muted-foreground">Research banks by location, asset size, and commercial lending activity</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search bank name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger><SelectValue placeholder="All States" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {states.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={sizeFilter} onValueChange={setSizeFilter}>
              <SelectTrigger><SelectValue placeholder="All Sizes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sizes</SelectItem>
                <SelectItem value="small">Community (&lt;$5B)</SelectItem>
                <SelectItem value="mid">Regional ($5B–$100B)</SelectItem>
                <SelectItem value="large">National ($100B+)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* SBA Lending Chart */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">SBA Lending Activity Comparison</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip />
                <Bar dataKey="sbaLoans" name="SBA Loans" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Bank Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((bank) => (
          <Card key={bank.name} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-sm">{bank.name}</h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {bank.city}, {bank.state}
                  </div>
                </div>
                <Badge variant="outline">{bank.rating}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  <div>
                    <p className="text-muted-foreground">Total Assets</p>
                    <p className="font-semibold">{formatCurrency(bank.assets)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="h-3.5 w-3.5 text-blue-400" />
                  <div>
                    <p className="text-muted-foreground">Branches</p>
                    <p className="font-semibold">{bank.branches.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Landmark className="h-3.5 w-3.5 text-violet-400" />
                  <div>
                    <p className="text-muted-foreground">SBA Loans</p>
                    <p className="font-semibold">{bank.sbaLoans.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-cyan-400" />
                  <div>
                    <p className="text-muted-foreground">Commercial Portfolio</p>
                    <p className="font-semibold">{formatCurrency(bank.commercialPortfolio)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No banks match your search criteria. Try adjusting filters.
          </CardContent>
        </Card>
      )}

      <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-indigo-500/5">
        <CardContent className="pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Banking data is for educational reference. Visit{" "}
            <a href="https://www.ibanknet.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
              iBanknet.com <ExternalLink className="h-3 w-3" />
            </a>{" "}
            for comprehensive bank research and FDIC data.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
