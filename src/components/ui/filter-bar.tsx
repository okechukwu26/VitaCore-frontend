"use client";

import { useMemo } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldConfig {
  key: string;
  label: string;
  options: FilterOption[];
  placeholder?: string;
}

interface FilterBarProps {
  fields: FilterFieldConfig[];
  /** Current filter values, keyed by field key. Empty string / undefined means "no filter". */
  values: Record<string, string | undefined>;
  onChange: (key: string, value: string | undefined) => void;
  onClearAll: () => void;
  className?: string;
}

export function FilterBar({
  fields,
  values,
  onChange,
  onClearAll,
  className,
}: FilterBarProps) {
  const activeFilters = useMemo(
    () =>
      fields
        .map((field) => {
          const value = values[field.key];
          if (!value) return null;
          const option = field.options.find((o) => o.value === value);
          return option ? { field, option } : null;
        })
        .filter(
          (f): f is { field: FilterFieldConfig; option: FilterOption } =>
            f !== null,
        ),
    [fields, values],
  );

  const hasActiveFilters = activeFilters.length > 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {/* Desktop: inline dropdowns */}
        <div className="hidden items-center gap-2 sm:flex">
          {fields.map((field) => (
            <Select
              key={field.key}
              value={values[field.key] ?? ""}
              onValueChange={(v) => onChange(field.key, v || undefined)}
            >
              <SelectTrigger className="h-9 w-auto min-w-[9rem] text-xs">
                <SelectValue placeholder={field.placeholder ?? field.label} />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>

        {/* Mobile: single popover holding all filters, to save horizontal space */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 text-xs sm:hidden"
            >
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
              Filters
              {hasActiveFilters && (
                <Badge className="ml-1.5 h-4 min-w-4 px-1 text-[10px]">
                  {activeFilters.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 space-y-3">
            {fields.map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  {field.label}
                </label>
                <Select
                  value={values[field.key] ?? ""}
                  onValueChange={(v) => onChange(field.key, v || undefined)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder={field.placeholder ?? "Any"} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={opt.value}
                        className="text-xs"
                      >
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-full text-xs"
                onClick={onClearAll}
              >
                Clear all
              </Button>
            )}
          </PopoverContent>
        </Popover>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="hidden h-9 text-xs text-muted-foreground sm:flex"
            onClick={onClearAll}
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Active filter chips — shown on all breakpoints so mobile users
          can see/remove filters without reopening the popover. */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5">
          {activeFilters.map(({ field, option }) => (
            <Badge
              key={field.key}
              variant="secondary"
              className="gap-1 pl-2 pr-1 text-[11px] font-normal"
            >
              {field.label}: {option.label}
              <button
                type="button"
                onClick={() => onChange(field.key, undefined)}
                aria-label={`Remove ${field.label} filter`}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
