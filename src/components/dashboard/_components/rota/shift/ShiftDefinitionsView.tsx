// components/rota/ShiftDefinitionsView.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId } from "@/hooks";
import { useDepartmentsQuery } from "@/hooks/query/department";
import { useGetAllLocations } from "@/hooks/query/location";
import type { ShiftTemplate, ShiftType } from "@/lib/api/rota";
import {
  Building2,
  Clock,
  Edit2,
  Filter,
  Layers,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { getShiftTypeBadge } from "./shift-badges";

interface ShiftDefinitionsViewProps {
  shiftTemplates: ShiftTemplate[];
  locations?: { id: string; name: string }[];
  departments?: { id: string; name: string }[];
  onSeedPresets: () => void;
  onNewTemplate: () => void;
  onEditTemplate: (tmpl: ShiftTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onScheduleFromTemplate: (tmpl: ShiftTemplate) => void;
}

export function ShiftDefinitionsView({
  shiftTemplates,
  locations: propLocations,
  departments: propDepartments,
  onSeedPresets,
  onNewTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onScheduleFromTemplate,
}: ShiftDefinitionsViewProps) {
  // Query fallback if not provided in props
  const { data: fetchedLocations = [] } = useGetAllLocations();
  const { data: fetchedDepartments = [] } = useDepartmentsQuery();

  const locations = propLocations || fetchedLocations;
  const allDepartments = propDepartments || fetchedDepartments;

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [shiftTypeFilter, setShiftTypeFilter] = useState("ALL");

  // Departments by selected location if applicable
  const { data: locationDepartments = [] } = useGetDepartmentByLocationId(
    locationFilter !== "ALL" ? locationFilter : "",
  );

  const availableDepartments =
    locationFilter !== "ALL" && locationDepartments.length > 0
      ? locationDepartments
      : allDepartments;

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    locationFilter !== "ALL" ||
    departmentFilter !== "ALL" ||
    shiftTypeFilter !== "ALL";

  function handleResetFilters() {
    setSearchQuery("");
    setLocationFilter("ALL");
    setDepartmentFilter("ALL");
    setShiftTypeFilter("ALL");
  }

  // Filtered Templates
  const filteredTemplates = useMemo(() => {
    return shiftTemplates.filter((tmpl) => {
      if (locationFilter !== "ALL" && tmpl.locationId !== locationFilter) {
        return false;
      }
      if (
        departmentFilter !== "ALL" &&
        tmpl.departmentId !== departmentFilter
      ) {
        return false;
      }
      if (
        shiftTypeFilter !== "ALL" &&
        tmpl.shiftType !== (shiftTypeFilter as ShiftType)
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = tmpl.name.toLowerCase().includes(q);
        const matchDept = tmpl.departmentName?.toLowerCase().includes(q);
        const matchLoc = tmpl.locationName?.toLowerCase().includes(q);
        const matchDesc = tmpl.description?.toLowerCase().includes(q);
        if (!matchName && !matchDept && !matchLoc && !matchDesc) return false;
      }
      return true;
    });
  }, [
    shiftTemplates,
    locationFilter,
    departmentFilter,
    shiftTypeFilter,
    searchQuery,
  ]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-500/10 via-primary/5 to-purple-500/10 border shadow-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>Time-Specific Shift Definitions</span>
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Standardized shift hours, break allocations, and facility tags.
            Filter by location and department to inspect or seed duty templates.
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

      {/* Filter Control Bar */}
      <Card className="border-border/70 shadow-xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search shift name, ward..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>

            {/* Location Filter */}
            <Select
              value={locationFilter}
              onValueChange={(val) => {
                setLocationFilter(val);
                setDepartmentFilter("ALL");
              }}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Facility Locations</SelectItem>
                {locations.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Department Filter */}
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Departments</SelectItem>
                {availableDepartments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Shift Type Filter */}
            <Select
              value={shiftTypeFilter}
              onValueChange={setShiftTypeFilter}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Shift Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Shift Types</SelectItem>
                <SelectItem value="MORNING">Morning Shift</SelectItem>
                <SelectItem value="AFTERNOON">Afternoon Shift</SelectItem>
                <SelectItem value="NIGHT">Night Shift</SelectItem>
                <SelectItem value="ON_CALL">On-Call Duty</SelectItem>
              </SelectContent>
            </Select>

            {/* Reset Filters */}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-9 text-xs font-semibold text-muted-foreground hover:text-foreground gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Shift Templates Grid */}
      {shiftTemplates.length === 0 ? (
        <Card className="border shadow-xs rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-foreground">
            No shift definitions configured
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Create or seed shift templates (e.g. Morning 07:00 - 15:00, Night
            22:00 - 08:00) tied to a specific location and department.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={onSeedPresets} className="gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Seed Standard Clinical Shifts</span>
            </Button>
          </div>
        </Card>
      ) : filteredTemplates.length === 0 ? (
        <Card className="border-dashed shadow-xs rounded-2xl p-12 text-center">
          <Filter className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <h3 className="font-bold text-base text-foreground mt-3">
            No shift definitions match current filters
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Try adjusting your search query, location, or department filters.
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="gap-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filter Criteria</span>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((tmpl) => (
            <Card
              key={tmpl.id}
              className="border shadow-xs rounded-2xl hover:border-primary/40 transition-all group overflow-hidden flex flex-col justify-between"
            >
              <div>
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
                        {getShiftTypeBadge(
                          tmpl.shiftType,
                          undefined,
                          tmpl.color,
                        )}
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

                <CardContent className="p-5 pt-0 space-y-3">
                  <div className="p-3 bg-muted/40 rounded-xl space-y-2 border border-border/50">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        <span>Shift Timing:</span>
                      </span>
                      <span className="font-bold text-foreground">
                        {tmpl.startTime} – {tmpl.endTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        <span>Location:</span>
                      </span>
                      <span className="font-semibold text-foreground">
                        {tmpl.locationName || "All Locations"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Department:</span>
                      </span>
                      <span className="font-semibold text-foreground">
                        {tmpl.departmentName || "All Departments"}
                      </span>
                    </div>
                  </div>

                  {tmpl.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {tmpl.description}
                    </p>
                  )}
                </CardContent>
              </div>

              <div className="p-5 pt-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onScheduleFromTemplate(tmpl)}
                  className="w-full gap-2 font-semibold hover:bg-primary hover:text-primary-foreground transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Assign Staff to this Shift</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
