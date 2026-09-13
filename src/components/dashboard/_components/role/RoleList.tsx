"use client";

import { Search, Shield, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Role } from "@/interface/role";
import { useState } from "react";

interface RoleListProps {
  roles: Role[];
  isLoading: boolean;
  activeRoleId?: string;
  onSelect: (id: string) => void;
  onDelete: (role: Role) => void;
}

export function RoleList({
  roles,
  isLoading,
  activeRoleId,
  onSelect,
  onDelete,
}: RoleListProps) {
  const [search, setSearch] = useState("");

  const filtered = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.code.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl flex flex-col lg:h-[640px]">
      <CardHeader className="pb-3 shrink-0">
        <CardTitle className="text-sm font-bold flex items-center justify-between">
          <span>Facility Roles</span>
          <Badge variant="secondary" className="text-xs">
            {roles.length}
          </Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Select a role to inspect active permissions
        </CardDescription>
        <div className="relative mt-2">
          <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 rounded-lg bg-background/60 text-xs"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-2 p-4 pt-0 flex-1 min-h-0 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : (
          filtered.map((r) => {
            const isSelected = activeRoleId === r.id;
            return (
              <div
                key={r.id}
                onClick={() => onSelect(r.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-sm"
                    : "border-border/60 hover:bg-muted/40"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-foreground">
                      {r.name}
                    </span>
                    {r.isSystem && (
                      <Badge
                        variant="outline"
                        className="text-[9px] py-0 border-muted-foreground/30"
                      >
                        System
                      </Badge>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    {r.code}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield
                    className={`size-4 ${isSelected ? "text-primary" : "text-muted-foreground/40"}`}
                  />
                  {!r.isSystem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(r);
                      }}
                      className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
