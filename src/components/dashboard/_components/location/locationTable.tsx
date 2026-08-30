import { MoreHorizontal, Pencil, PowerOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Location } from "@/interface/location";
import { formatLocationPlace, LOCATION_TYPE_LABELS } from "./extractLocation";

interface LocationTableProps {
  locations: Location[];
  onEdit: (location: Location) => void;
  onDeactivate: (location: Location) => void;
}

function statusVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "ACTIVE") return "default";
  if (status === "INACTIVE" || status === "SUSPENDED" || status === "CLOSED")
    return "destructive";
  return "secondary";
}

export function LocationTable({
  locations,
  onEdit,
  onDeactivate,
}: LocationTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-xl border lg:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Operational</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {locations.map((location) => (
            <TableRow key={location.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium">{location.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {location.code}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-sm">
                {LOCATION_TYPE_LABELS[location.type] ?? location.type}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatLocationPlace(location) || "—"}
              </TableCell>
              <TableCell>
                <Badge
                  variant={statusVariant(location.status)}
                  className="text-xs"
                >
                  {location.status}
                </Badge>
              </TableCell>
              <TableCell>
                <span
                  className={
                    location.isOperational
                      ? "text-xs text-emerald-600 dark:text-emerald-400"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {location.isOperational ? "Yes" : "No"}
                </span>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(location)}>
                      <Pencil className="mr-2 h-3.5 w-3.5" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDeactivate(location)}
                      className="text-rose-600 focus:text-rose-600"
                    >
                      <PowerOff className="mr-2 h-3.5 w-3.5" />
                      Deactivate
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
