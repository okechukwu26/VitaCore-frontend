import { memo } from "react";
import { Building2, MapPin, MoreVertical, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Department } from "@/interface/department";
import { formatLocationPlace } from "../location/extractLocation";

interface DepartmentCardProps {
  department: Department;
  onEdit: (department: Department) => void;
  onDeactivate: (department: Department) => void;
}

function DepartmentCardImpl({
  department,
  onEdit,
  onDeactivate,
}: DepartmentCardProps) {
  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardContent className="p-4 space-y-2.5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Building2 className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {department.name}
              </p>
              <Badge
                variant="outline"
                className={`mt-0.5 text-[10px] ${
                  department.status === "ACTIVE"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-400"
                }`}
              >
                {department.status === "ACTIVE" ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-7">
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(department)}>
                Edit
              </DropdownMenuItem>
              {department.status === "ACTIVE" && (
                <DropdownMenuItem
                  onClick={() => onDeactivate(department)}
                  className="text-rose-600 dark:text-rose-400"
                >
                  Deactivate
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {department.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {department.description}
          </p>
        )}

        <div className="flex sm:direction-column items-center gap-3 pt-1 text-[11px] text-muted-foreground">
          <span className="flex items-center min-w-0 truncate">
            <MapPin className="size-3 mr-1 shrink-0 opacity-70" />
            <span className="truncate">
              {department.location.name}{" "}
              {formatLocationPlace(department.location)}
            </span>
          </span>

          <span className="ml-auto flex shrink-0 items-center">
            <Users className="size-3 mr-1 opacity-70" />
            {department.staffCount ?? 0} staff
          </span>
        </div>
        <Badge
          variant="outline"
          className="shrink-0 border-sky-500/30 bg-sky-500/10 text-[10px] font-medium capitalize text-sky-600 dark:text-sky-400"
        >
          {department.location.type.toLowerCase()}
        </Badge>
      </CardContent>
    </Card>
  );
}

export const DepartmentCard = memo(DepartmentCardImpl);
