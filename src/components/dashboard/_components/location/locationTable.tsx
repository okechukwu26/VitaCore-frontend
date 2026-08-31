import { Activity, MoreHorizontal, Pencil, PowerOff } from "lucide-react";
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
import { Location, LocationStatus } from "@/interface/location";
import { formatLocationPlace, LOCATION_TYPE_LABELS } from "./extractLocation";
import { useState } from "react";
import { ImageSwiper } from "@/components/ui/image-swiper";
import { ImageSwiperDialog } from "@/components/ui/imageSwipperDialog";

interface LocationTableProps {
  locations: Location[];
  onEdit: (location: Location) => void;
  onDeactivate: (location: Location, status: LocationStatus) => void;
  onActivate: (location: Location, status: LocationStatus) => void;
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
  onActivate,
}: LocationTableProps) {
  const [viewingImages, setViewingImages] = useState<Location | null>(null);
  return (
    <div className="hidden overflow-hidden rounded-xl border lg:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Operational</TableHead>
            <TableHead className="w-12" />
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
              <TableCell className="text-sm text-muted-foreground">
                {location.phone || "—"}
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
                <div className="flex items-center gap-2">
                  {location.locationImages?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setViewingImages(location)}
                      className="shrink-0 overflow-hidden rounded-md border h-8 w-8"
                      title="View images"
                    >
                      <img
                        src={location.locationImages[0].url}
                        alt={location.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {location.status === "ACTIVE" && (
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
                        onClick={() => onDeactivate(location, "ARCHIVED")}
                        className="text-rose-600 focus:text-rose-600"
                      >
                        <PowerOff className="mr-2 h-3.5 w-3.5" />
                        Deactivate
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                {location.status !== "ACTIVE" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onActivate(location, "ACTIVE")}
                        className="text-emerald-600 focus:text-emerald-600"
                      >
                        <Activity className="mr-2 h-3.5 w-3.5" />
                        Activate
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {viewingImages && (
        <ImageSwiperDialog
          open={Boolean(viewingImages.locationImages.length)}
          onOpenChange={(open: boolean) => !open && setViewingImages(null)}
          images={viewingImages.locationImages.map((img) => ({
            id: img.id,
            url: img.url,
            alt: "",
          }))}
          title={viewingImages.name}
        />
      )}
    </div>
  );
}
