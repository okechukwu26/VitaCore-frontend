// components/rota/RotaPageHeader.tsx
"use client";

import { CalendarDays, Layers, Mail, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RotaPageHeaderProps {
  onOpenNotify: () => void;
  onOpenAutoGenerate: () => void;
  onOpenNewTemplate: () => void;
  onOpenScheduleShift: () => void;
}

export function RotaPageHeader({
  onOpenNotify,
  onOpenAutoGenerate,
  onOpenNewTemplate,
  onOpenScheduleShift,
}: RotaPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Staff Rota & Shift Management
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage time-specific shift definitions and assign date-specific
              staff rotas with automated overlap collision protection.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenNotify}
          className="gap-2 bg-background hover:bg-muted/80 shadow-xs"
        >
          <Mail className="w-4 h-4 text-primary" />
          <span>Email Roster</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenAutoGenerate}
          className="gap-2 border-primary/30 text-primary hover:bg-primary/10 shadow-xs font-semibold"
        >
          <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          <span>Auto-Generate Rota</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenNewTemplate}
          className="gap-2 shadow-xs"
        >
          <Layers className="w-4 h-4 text-blue-500" />
          <span>New Shift Definition</span>
        </Button>

        <Button
          size="sm"
          onClick={onOpenScheduleShift}
          className="gap-2 shadow-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Assign Staff to Rota</span>
        </Button>
      </div>
    </div>
  );
}
