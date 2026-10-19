import type { StaffProfile } from "./types";
import { StaffTableRow } from "./staffTableRow";

const COLUMNS = [
  { label: "Staff", className: "" },
  { label: "Job & Roles", className: "" },
  { label: "Location & Dept", className: "" },
  { label: "License & Employment", className: "" },
  { label: "Contact", className: "" },
  { label: "Status", className: "text-center" },
  { label: "Actions", className: "text-right" },
];

function EmptyRow({ children }: { children: React.ReactNode }) {
  return (
    <tr>
      <td
        colSpan={COLUMNS.length}
        className="px-4 py-8 text-center text-muted-foreground"
      >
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
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-y border-border bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.label} className={`px-4 py-3 ${c.className}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {isLoading ? (
            <EmptyRow>Loading staff directory...</EmptyRow>
          ) : staff.length === 0 ? (
            <EmptyRow>No staff members found matching criteria.</EmptyRow>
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
