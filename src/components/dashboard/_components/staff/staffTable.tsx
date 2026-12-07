import { useAuthStore } from "@/stores/auth-store";
import type { StaffProfile } from "./types";
import { StaffTableRow } from "./staffTableRow";

function EmptyRow({
  colSpan,
  children,
}: {
  colSpan: number;
  children: React.ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-8 text-center text-muted-foreground">
        {children}
      </td>
    </tr>
  );
}

interface Props {
  staff: StaffProfile[];
  isLoading: boolean;
  onEdit: (s: StaffProfile) => void;
}

export function StaffTable({ staff, isLoading, onEdit }: Props) {
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission);
  const canOpenActions = hasAnyPermission([
    "staff-profile:update",
    "staff-assignment:read",
    "staff-assignment:create",
    "staff-assignment:update",
    "staff-credential:read",
    "staff-credential:upload",
    "staff-credential:approve",
  ]);

  const columns = [
    { label: "Staff", className: "" },
    { label: "Job & Roles", className: "" },
    { label: "Location & Dept", className: "" },
    { label: "License & Employment", className: "" },
    { label: "Contact", className: "" },
    { label: "Status", className: "text-center" },
    ...(canOpenActions ? [{ label: "Actions", className: "text-right" }] : []),
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y border-border bg-muted/50 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <tr>
            {columns.map((c) => (
              <th key={c.label} className={`px-4 py-3 ${c.className}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {isLoading ? (
            <EmptyRow colSpan={columns.length}>
              Loading staff directory...
            </EmptyRow>
          ) : staff.length === 0 ? (
            <EmptyRow colSpan={columns.length}>
              No staff members found matching criteria.
            </EmptyRow>
          ) : (
            staff.map((s) => (
              <StaffTableRow key={s.id} staff={s} onEdit={onEdit} />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
