import { Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import type { GenderFilter } from "./types";

interface PatientSearchFiltersProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  filterGender: GenderFilter;
  onFilterGenderChange: (value: GenderFilter) => void;
}

export function PatientSearchFilters({
  searchQuery,
  onSearchQueryChange,
  filterGender,
  onFilterGenderChange,
}: PatientSearchFiltersProps) {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, MRN (e.g. MRN-2026-0842), or phone..."
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filterGender}
              onChange={(e) =>
                onFilterGenderChange(e.target.value as GenderFilter)
              }
              className="h-10 rounded-xl border border-input bg-background/60 px-3 text-xs font-semibold shadow-xs outline-none"
            >
              <option value="ALL">All Genders</option>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
