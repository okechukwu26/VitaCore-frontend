// components/rota/RotaFiltersBar.tsx
"use client";

import { Building2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Department } from "@/interface/department";

interface RotaFiltersBarProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (val: string) => void;
  shiftFilter: string;
  onShiftFilterChange: (val: string) => void;
  departments: Department[];
}

export function RotaFiltersBar({
  searchQuery,
  onSearchQueryChange,
  departmentFilter,
  onDepartmentFilterChange,
  shiftFilter,
  onShiftFilterChange,
  departments,
}: RotaFiltersBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search staff, ward, notes, shift name..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          className="pl-9 bg-card rounded-xl"
        />
      </div>

      <Select value={departmentFilter} onValueChange={onDepartmentFilterChange}>
        <SelectTrigger className="w-full sm:w-[200px] bg-card rounded-xl">
          <Building2 className="w-4 h-4 mr-2 text-muted-foreground" />
          <SelectValue placeholder="All Departments" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Departments</SelectItem>
          {departments.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={shiftFilter} onValueChange={onShiftFilterChange}>
        <SelectTrigger className="w-full sm:w-[170px] bg-card rounded-xl">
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
    </div>
  );
}
