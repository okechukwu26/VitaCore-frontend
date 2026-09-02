// components/department/departmentTable.tsx
import { memo, useState } from "react";
import { MoreHorizontal, Pencil, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Department } from "@/interface/department";
import { ImageSwiperDialog } from "@/components/ui/imageSwipperDialog";

interface DepartmentTableProps {
  departments: Department[];
  onEdit: (department: Department) => void;
  onDeactivate: (department: Department) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const locationTypeStyles: Record<string, string> = {
  HQ: "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  BRANCH: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  WAREHOUSE:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
};

function locationTypeClass(type: string) {
  return (
    locationTypeStyles[type] ??
    "border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-400"
  );
}

function DepartmentTableImpl({
  departments,
  onEdit,
  onDeactivate,
}: DepartmentTableProps) {
  const [viewingImages, setViewingImages] = useState<Department | null>(null);
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>City / State</TableHead>
            <TableHead>Staff</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="w-[60px]" />
            <TableHead className="w-[60px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {departments.map((department) => {
            const { location } = department;
            return (
              <TableRow key={department.id}>
                <TableCell>
                  <p className="font-medium text-foreground">
                    {department.name}
                  </p>
                  {department.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {department.description}
                    </p>
                  )}
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {location ? (
                    <div className="flex flex-col">
                      <span className="text-foreground">{location.name}</span>
                      <span className="text-[11px]">{location.code}</span>
                    </div>
                  ) : (
                    "No location"
                  )}
                </TableCell>

                <TableCell>
                  {location ? (
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium capitalize ${locationTypeClass(
                        location.type,
                      )}`}
                    >
                      {location.type.toLowerCase()}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {location ? (
                    <span className="text-xs">
                      {location.city?.name}
                      {location.state?.name ? `, ${location.state.name}` : ""}
                    </span>
                  ) : (
                    "—"
                  )}
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {department.staffCount ?? 0}
                </TableCell>

                <TableCell>
                  <Badge
                    variant={department.isActive ? "default" : "secondary"}
                    className="text-[10px]"
                  >
                    {department.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>

                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(department.createdAt)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {department.departmentImages?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setViewingImages(department)}
                        className="shrink-0 overflow-hidden rounded-md border h-8 w-8"
                        title="View images"
                      >
                        <img
                          src={department.departmentImages[0].url}
                          alt={department.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" className="size-7">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(department)}>
                        <Pencil className="size-3.5 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      {department.isActive && (
                        <DropdownMenuItem
                          onClick={() => onDeactivate(department)}
                          className="text-destructive focus:text-destructive"
                        >
                          <XCircle className="size-3.5 mr-2" />
                          Deactivate
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {viewingImages && (
        <ImageSwiperDialog
          open={Boolean(viewingImages.departmentImages.length)}
          onOpenChange={(open: boolean) => !open && setViewingImages(null)}
          images={viewingImages.departmentImages.map((img) => ({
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

export const DepartmentTable = memo(DepartmentTableImpl);
