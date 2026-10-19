"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Bed } from "@/lib/api/wards-beds";
import { BedCard } from "./BedCard";

interface BedsPanelProps {
  beds: Bed[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onCheckIn: (bed: Bed) => void;
  onTransfer: (bed: Bed) => void;
  onCheckOut: (bed: Bed) => void;
  onSetAvailable: (bed: Bed) => void;
  onOpenHistory?: (bed: Bed) => void;
}

export function BedsPanel({
  beds,
  isLoading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onCheckIn,
  onTransfer,
  onCheckOut,
  onSetAvailable,
  onOpenHistory,
}: BedsPanelProps) {
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const filteredBeds = beds.filter((bed) => {
    const codeMatches = bed.code
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const statusMatches = statusFilter === "ALL" || bed.status === statusFilter;
    return codeMatches && statusMatches;
  });
  const totalPages = Math.max(1, Math.ceil(filteredBeds.length / pageSize));
  const visibleBeds = filteredBeds.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  return (
    <div className="space-y-4">
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex items-center gap-2">
            <div className="relative w-44">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search bed code..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="h-8 pl-8 text-xs bg-background/50"
              />
            </div>

            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="h-8 w-[130px] text-xs bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="AVAILABLE">Available</SelectItem>
                <SelectItem value="OCCUPIED">Occupied</SelectItem>
                <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                <SelectItem value="RESERVED">Reserved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            Loading visual bed matrix...
          </div>
        ) : filteredBeds.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No beds matching the selected filters.
          </div>
        ) : (
          visibleBeds.map((bed) => (
            <BedCard
              key={bed.id}
              bed={bed}
              onCheckIn={onCheckIn}
              onTransfer={onTransfer}
              onCheckOut={onCheckOut}
              onSetAvailable={onSetAvailable}
              onOpenHistory={onOpenHistory}
            />
          ))
        )}
      </div>
      {filteredBeds.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border/60 pt-4">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredBeds.length)} of {filteredBeds.length} beds
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
