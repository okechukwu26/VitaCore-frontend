// components/rota/ShiftDefinitionsView.tsx
"use client";

import {
  Building2,
  Clock,
  Edit2,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getShiftTypeBadge } from "./shift-badges";
import type { ShiftTemplate } from "@/lib/api/rota";

interface ShiftDefinitionsViewProps {
  shiftTemplates: ShiftTemplate[];
  onSeedPresets: () => void;
  onNewTemplate: () => void;
  onEditTemplate: (tmpl: ShiftTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onScheduleFromTemplate: (tmpl: ShiftTemplate) => void;
}

export function ShiftDefinitionsView({
  shiftTemplates,
  onSeedPresets,
  onNewTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onScheduleFromTemplate,
}: ShiftDefinitionsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-500/10 via-primary/5 to-purple-500/10 border shadow-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>Time-Specific Shift Definitions</span>
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Configure your facility's standardized shift hours, break times, and
            color tags. When creating a rota, staff members are assigned to
            these shifts for specific dates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onSeedPresets}
            className="gap-2 bg-background hover:bg-muted font-medium"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Seed Standard Shifts</span>
          </Button>
          <Button
            size="sm"
            onClick={onNewTemplate}
            className="gap-2 font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>New Shift Definition</span>
          </Button>
        </div>
      </div>

      {shiftTemplates.length === 0 ? (
        <Card className="border shadow-xs rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-foreground">
            No shift definitions configured
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Create shift templates (e.g. Morning 07:00 - 15:00, Night 20:00 -
            08:00) so you can easily assign staff to rotas.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={onSeedPresets} className="gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Seed Standard Clinical Shifts</span>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shiftTemplates.map((tmpl) => (
            <Card
              key={tmpl.id}
              className="border shadow-xs rounded-2xl hover:border-primary/40 transition-all group overflow-hidden"
            >
              <div
                className="h-2 w-full"
                style={{ backgroundColor: tmpl.color || "#3B82F6" }}
              />
              <CardHeader className="p-5 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {tmpl.name}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {getShiftTypeBadge(tmpl.shiftType, undefined, tmpl.color)}
                      <Badge variant="outline" className="text-[11px]">
                        {tmpl.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => onEditTemplate(tmpl)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                      onClick={() => onDeleteTemplate(tmpl.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-0 space-y-4">
                <div className="p-3 bg-muted/40 rounded-xl space-y-1.5 border border-border/50">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      <span>Shift Timing:</span>
                    </span>
                    <span className="font-bold text-foreground">
                      {tmpl.startTime} – {tmpl.endTime}
                    </span>
                  </div>
                  {tmpl.departmentName && (
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Default Dept:</span>
                      </span>
                      <span className="text-foreground">
                        {tmpl.departmentName}
                      </span>
                    </div>
                  )}
                </div>

                {tmpl.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {tmpl.description}
                  </p>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onScheduleFromTemplate(tmpl)}
                  className="w-full gap-2 font-semibold hover:bg-primary hover:text-primary-foreground transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Assign Staff to this Shift</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
