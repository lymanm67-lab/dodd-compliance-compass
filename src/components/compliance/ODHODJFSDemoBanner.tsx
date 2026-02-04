import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Database, Trash2, Loader2, FileCheck, Users, Calendar, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface ODHODJFSDemoBannerProps {
  module: "odh" | "mco" | "odjfs";
  isDemoActive: boolean;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  isLoading?: boolean;
  stats?: {
    licenses?: number;
    mcos?: number;
    events?: number;
  };
}

const moduleConfig = {
  odh: {
    title: "ODH Licensure Demo",
    description: "Load sample home health licenses to explore tracking features",
    icon: FileCheck,
    activeDescription: "Viewing sample ODH license data",
  },
  mco: {
    title: "MCO Credentialing Demo",
    description: "Load sample credentialing status for all 6 Ohio MCOs",
    icon: Users,
    activeDescription: "Viewing sample MCO credentialing data",
  },
  odjfs: {
    title: "Compliance Calendar Demo",
    description: "Load sample ODJFS/ODH/ODM compliance events",
    icon: Calendar,
    activeDescription: "Viewing sample compliance events",
  },
};

export function ODHODJFSDemoBanner({ 
  module, 
  isDemoActive, 
  onLoadDemo, 
  onClearDemo,
  isLoading = false,
  stats 
}: ODHODJFSDemoBannerProps) {
  const config = moduleConfig[module];
  const Icon = config.icon;

  if (isDemoActive) {
    return (
      <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FlaskConical className="h-5 w-5 text-emerald-600 mt-0.5" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-emerald-700 dark:text-emerald-300">Demo Mode Active</span>
                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700 text-xs">
                  Sample Data
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{config.activeDescription}</p>
              {stats && (
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                  {stats.licenses !== undefined && (
                    <span className="flex items-center gap-1">
                      <FileCheck className="h-3 w-3" />
                      {stats.licenses} Licenses
                    </span>
                  )}
                  {stats.mcos !== undefined && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {stats.mcos} MCOs
                    </span>
                  )}
                  {stats.events !== undefined && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {stats.events} Events
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onClearDemo}
            disabled={isLoading}
            className="text-emerald-600 hover:text-emerald-700 border-emerald-500/30"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <X className="h-4 w-4 mr-2" />
            )}
            Exit Demo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-indigo-500 mt-0.5" />
          <div>
            <span className="font-medium text-indigo-700 dark:text-indigo-300">{config.title}</span>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
        </div>
        <Button
          variant="default"
          size="sm"
          onClick={onLoadDemo}
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <FlaskConical className="h-4 w-4 mr-2" />
          )}
          Load Demo Data
        </Button>
      </div>
    </div>
  );
}
