import { Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
    <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, MRN (e.g. MRN-2026-0842), or phone..."
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              value={filterGender}
              onValueChange={(val) =>
                onFilterGenderChange(val as GenderFilter)
              }
            >
              <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/60 text-xs font-semibold">
                <SelectValue placeholder="All Genders" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="ALL">All Genders</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="MALE">Male</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
