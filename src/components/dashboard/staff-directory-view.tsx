"use client";

import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

import { EditStaffDialog } from "./_components/staff/editStaffDialog";
import {
  StaffFilters,
  StaffFilterState,
} from "./_components/staff/staffFilters";
import { StaffPagination } from "./_components/staff/staffPagination";
import { StaffSummaryCards } from "./_components/staff/staffSummaryCards";
import { StaffTable } from "./_components/staff/staffTable";
import { ALL, StaffProfile } from "./_components/staff/types";

import { useStaffProfilesQuery } from "@/hooks";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";

export function StaffDirectoryView() {
  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    query,
    updateQuery,
    resetQuery,
  } = useStaffProfilesQuery();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<StaffProfile | null>(null);

  // ⚠ Adjust to your PaginatedDataRes shape (assumed: { data: T[]; meta: { total, totalPages } })
  const staff = data?.data.result ?? [];
  const total = data?.data?.total ?? 0;
  const totalPages = Math.max(data?.data?.totalPages ?? 1, 1);

  // --- search: local input for instant typing, debounced into the query ---
  const [searchInput, setSearchInput] = useState(query.search ?? "");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== (query.search ?? ""))
      updateQuery({ search: next || undefined, page: 1 });
    // intentionally only re-run when the debounced text changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, updateQuery]);

  // --- if the last item on the last page is removed, step back a page ---
  useEffect(() => {
    if (!isPlaceholderData && data && query.page > totalPages) {
      updateQuery({ page: totalPages });
    }
  }, [data, isPlaceholderData, query.page, totalPages, updateQuery]);

  // The query is the single source of truth for filters; "all" maps to undefined.
  const filters: StaffFilterState = {
    search: searchInput,
    locationId: query.locationId ?? ALL,
    departmentId: query.departmentId ?? ALL,
  };

  function handleFilterChange(patch: Partial<StaffFilterState>) {
    if (patch.search !== undefined) setSearchInput(patch.search); // debounced effect applies it

    const updates: Parameters<typeof updateQuery>[0] = {};
    if (patch.locationId !== undefined)
      updates.locationId =
        patch.locationId === ALL ? undefined : patch.locationId;
    if (patch.departmentId !== undefined)
      updates.departmentId =
        patch.departmentId === ALL ? undefined : patch.departmentId;

    // any filter change goes back to page 1
    if (Object.keys(updates).length > 0) updateQuery({ ...updates, page: 1 });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Users className="h-6 w-6 text-primary" />
            Hospital Staff Directory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage doctors, specialists, nursing cadres, pharmacists, and allied
            healthcare staff.
          </p>
        </div>
      </div>

      <StaffSummaryCards staff={staff} total={total} />

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <StaffFilters
            filters={filters}
            onChange={handleFilterChange}
            isFetching={isFetching && !isLoading}
          />
        </CardHeader>

        <CardContent className="p-0">
          {/* dim the old rows while the next page loads */}
          <div
            className={
              isPlaceholderData
                ? "opacity-60 transition-opacity"
                : "transition-opacity"
            }
          >
            <StaffTable
              staff={staff}
              isLoading={isLoading}
              onEdit={setEditing}
            />
          </div>

          <StaffPagination
            page={query.page}
            limit={query.limit}
            total={total}
            totalPages={totalPages}
            disabled={isPlaceholderData}
            onPageChange={(page) => updateQuery({ page })}
            onLimitChange={(limit) => updateQuery({ limit, page: 1 })}
          />
        </CardContent>
      </Card>

      {editing && (
        <EditStaffDialog
          key={editing.id}
          staff={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
