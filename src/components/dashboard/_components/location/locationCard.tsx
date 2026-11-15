import { memo } from "react";
import { Building2, MapPin, MoreVertical, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Location, LocationStatus } from "@/interface/location";
import { formatLocationPlace } from "./extractLocation";

interface LocationCardProps {
  location: Location;
  onEdit: (location: Location) => void;
  onDeactivate: (location: Location, status: LocationStatus) => void;
}

function LocationCardImpl({
  location,
  onEdit,
  onDeactivate,
}: LocationCardProps) {
  return (
    <Card className="border-border bg-card/70">
      <CardContent className="p-4 space-y-2.5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info">
              <MapPin className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {location.name}
              </p>
              <Badge
                variant="outline"
                className={`mt-0.5 text-xs ${
                  location.status === "ACTIVE"
                    ? "border-success bg-success-subtle text-success dark:text-success"
                    : "border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-400"
                }`}
              >
                {location.status === "ACTIVE" ? "Active" : "Inactive"}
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
              <DropdownMenuItem onClick={() => onEdit(location)}>
                Edit
              </DropdownMenuItem>
              {location.status === "ACTIVE" && (
                <DropdownMenuItem
                  onClick={() => onDeactivate(location, "ARCHIVED")}
                  className="text-destructive dark:text-destructive"
                >
                  Deactivate
                </DropdownMenuItem>
              )}
              {location.status !== "ACTIVE" && (
                <DropdownMenuItem
                  onClick={() => onDeactivate(location, "ACTIVE")}
                  className="text-success focus:text-success"
                >
                  Activate
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="text-xs text-muted-foreground">
          {formatLocationPlace(location)}
        </p>

        {location.phone && (
          <p className="flex items-center text-xs text-muted-foreground">
            <Phone className="size-3 mr-1.5 opacity-70" />
            {location.phone}
          </p>
        )}

        <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
          <span className="flex items-center">
            <Building2 className="size-3 mr-1 opacity-70" />
            {location._count.departments ?? 0} departments
          </span>
          <span>{location._count.staffProfiles ?? 0} staff</span>
        </div>
      </CardContent>
    </Card>
  );
}

export const LocationCard = memo(LocationCardImpl);
