import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, FileCode } from "lucide-react";

const SERVICE_CODES = [
  { code: "T1019", description: "Personal Care Services", rate: "$4.26/15min", category: "Homemaker/Personal Care" },
  { code: "T1020", description: "Personal Care Services (Live-in)", rate: "$3.84/15min", category: "Homemaker/Personal Care" },
  { code: "T1021", description: "Home Health Aide", rate: "$4.50/15min", category: "Home Health" },
  { code: "G0299", description: "Skilled Nursing (Home Health)", rate: "$35.00/visit", category: "Skilled Nursing" },
  { code: "G0300", description: "Skilled Nursing (Low Utilization)", rate: "$35.00/visit", category: "Skilled Nursing" },
  { code: "97110", description: "Therapeutic Exercises", rate: "$22.50/15min", category: "Therapy" },
  { code: "97530", description: "Therapeutic Activities", rate: "$24.00/15min", category: "Therapy" },
  { code: "S5125", description: "Attendant Care (Waiver)", rate: "$4.00/15min", category: "Attendant Care" },
  { code: "S5130", description: "Homemaker Services", rate: "$3.75/15min", category: "Homemaker/Personal Care" },
  { code: "S5150", description: "Respite Care (In-Home)", rate: "$4.50/15min", category: "Respite" },
  { code: "H2015", description: "Community Support Services", rate: "$12.50/15min", category: "Community" },
  { code: "H2016", description: "Community Support (Group)", rate: "$4.50/15min", category: "Community" },
];

export function ServiceCodeReference() {
  const [search, setSearch] = useState("");

  const filteredCodes = SERVICE_CODES.filter(
    (sc) =>
      sc.code.toLowerCase().includes(search.toLowerCase()) ||
      sc.description.toLowerCase().includes(search.toLowerCase()) ||
      sc.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileCode className="h-4 w-4" />
          Service Code Quick Reference
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search codes (T1019, G0299...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
        <div className="max-h-[200px] overflow-y-auto space-y-2">
          {filteredCodes.slice(0, 6).map((sc) => (
            <div key={sc.code} className="flex items-center justify-between p-2 rounded border text-sm">
              <div>
                <span className="font-mono font-bold text-primary">{sc.code}</span>
                <p className="text-xs text-muted-foreground">{sc.description}</p>
              </div>
              <div className="text-right">
                <Badge variant="secondary" className="text-xs">{sc.rate}</Badge>
                <p className="text-[10px] text-muted-foreground mt-0.5">{sc.category}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground text-center">
          Rates are Ohio Medicaid FFS estimates. MCO rates vary by contract.
        </p>
      </CardContent>
    </Card>
  );
}
