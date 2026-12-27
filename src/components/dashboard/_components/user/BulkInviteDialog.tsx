// _components/user/BulkInviteDialog.tsx
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  Trash2,
  FileSpreadsheet,
  Users,
} from "lucide-react";
import { Role } from "@/interface/role";
import { MembershipType } from "./invite.schema";
import {
  BulkInviteRow,
  buildInviteTemplate,
  parseInviteExcel,
  validateBulkRow,
  MAX_BULK_ROWS,
} from "@/lib/bulkinvite";
import { useCreateBulkInvite } from "@/hooks/mutation/invite";

const membershipTypeOptions = Object.values(MembershipType);

export function BulkInviteDialog({
  roles,
  disabled,
  refetch,
}: {
  roles: Role[];
  disabled: boolean;
  refetch: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [rows, setRows] = useState<BulkInviteRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [results, setResults] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: submitInvites, isPending: isSubmitting } =
    useCreateBulkInvite({
      onSuccess: (data) => {
        setResults(data.results);
        handleClose();
        refetch();
      },
    });

  const handleDownloadTemplate = async () => {
    const blob = await buildInviteTemplate(roles);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "invite-template.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResults(null);
    setFileError(null);
    setFileName(file.name);

    const buffer = await file.arrayBuffer();
    const { rows: parsedRows, fileError: err } = await parseInviteExcel(
      buffer,
      roles,
    );

    if (err) {
      setFileError(err);
      setRows([]);
    } else {
      setRows(parsedRows);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const updateRow = (id: string, patch: Partial<BulkInviteRow>) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const updated = { ...row, ...patch };
        updated.errors = validateBulkRow(updated);
        return updated;
      }),
    );
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleClose = () => {
    setIsOpen(false);
    setRows([]);
    setFileName(null);
    setFileError(null);
    setResults(null);
  };

  const hasErrors = rows.some((row) => Object.keys(row.errors).length > 0);
  const canSubmit = rows.length > 0 && !hasErrors && !isSubmitting;

  const handleSubmit = () => {
    if (isSubmitting || rows.length === 0 || hasErrors) return;
    submitInvites(
      rows.map((r) => ({
        firstName: r.firstName,
        lastName: r.lastName,
        email: r.email,
        roleId: r.roleId,
        type: r.type as MembershipType,
      })),
    );
  };

  const successCount =
    results?.filter((r) => r.status === "success").length ?? 0;
  const errorResults = results?.filter((r) => r.status === "error") ?? [];

  const errorInputClass = "border-destructive focus-visible:ring-red-200";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => (open ? setIsOpen(true) : handleClose())}
    >
      {disabled ? (
        <span title="You've reached your plan's staff seat limit">
          <Button
            type="button"
            disabled
            variant="outline"
            className="h-10 gap-2 rounded-lg px-4"
          >
            <Upload className="h-4 w-4" />
            Bulk upload
          </Button>
        </span>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2 rounded-lg px-4"
          >
            <Upload className="h-4 w-4" />
            Bulk upload
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="w-[95vw] sm:max-w-[75vw] lg:max-w-[1100px] overflow-hidden rounded-lg p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Bulk invite users
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                Download the template, fill in up to {MAX_BULK_ROWS} users, then
                upload it here to review before sending.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadTemplate}
              className="h-10 gap-2 rounded-lg"
            >
              <Download className="h-4 w-4" />
              Download template
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx"
              onChange={handleFileChange}
              className="hidden"
              id="bulk-invite-file"
            />
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 gap-2 rounded-lg"
            >
              <Upload className="h-4 w-4" />
              Upload filled template
            </Button>

            {fileName && !fileError && (
              <span className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {fileName}
              </span>
            )}

            {rows.length > 0 && (
              <span className="ml-auto rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
                {rows.length}/{MAX_BULK_ROWS} rows
              </span>
            )}
          </div>

          {fileError && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive-subtle px-4 py-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {fileError}
            </div>
          )}

          {rows.length === 0 && !fileError && !results && (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
              <FileSpreadsheet className="h-8 w-8 text-muted-foreground/60" />
              No file uploaded yet — download the template to get started.
            </div>
          )}

          {rows.length > 0 && !results && (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted text-left text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="w-10 px-4 py-3">#</th>
                    <th className="px-3 py-3">First name</th>
                    <th className="px-3 py-3">Last name</th>
                    <th className="px-3 py-3">Email</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="w-10 px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((row, i) => (
                    <tr key={row.id} className="bg-card">
                      <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                        {i + 1}
                      </td>
                      <td className="min-w-[140px] px-3 py-3 align-top">
                        <Input
                          value={row.firstName}
                          onChange={(e) =>
                            updateRow(row.id, { firstName: e.target.value })
                          }
                          className={cn(
                            "h-9",
                            row.errors.firstName && errorInputClass,
                          )}
                        />
                        {row.errors.firstName && (
                          <p className="mt-1 text-xs text-destructive">
                            {row.errors.firstName}
                          </p>
                        )}
                      </td>
                      <td className="min-w-[140px] px-3 py-3 align-top">
                        <Input
                          value={row.lastName}
                          onChange={(e) =>
                            updateRow(row.id, { lastName: e.target.value })
                          }
                          className={cn(
                            "h-9",
                            row.errors.lastName && errorInputClass,
                          )}
                        />
                        {row.errors.lastName && (
                          <p className="mt-1 text-xs text-destructive">
                            {row.errors.lastName}
                          </p>
                        )}
                      </td>
                      <td className="min-w-[220px] px-3 py-3 align-top">
                        <Input
                          value={row.email}
                          onChange={(e) =>
                            updateRow(row.id, { email: e.target.value })
                          }
                          className={cn(
                            "h-9",
                            row.errors.email && errorInputClass,
                          )}
                        />
                        {row.errors.email && (
                          <p className="mt-1 text-xs text-destructive">
                            {row.errors.email}
                          </p>
                        )}
                      </td>
                      <td className="min-w-[160px] px-3 py-3 align-top">
                        <Select
                          value={row.roleId}
                          onValueChange={(v) =>
                            updateRow(row.id, { roleId: v })
                          }
                        >
                          <SelectTrigger
                            className={cn(
                              "h-9",
                              row.errors.roleId && errorInputClass,
                            )}
                          >
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {row.errors.roleId && (
                          <p className="mt-1 text-xs text-destructive">
                            {row.errors.roleId}
                          </p>
                        )}
                      </td>
                      <td className="min-w-[150px] px-3 py-3 align-top">
                        <Select
                          value={row.type}
                          onValueChange={(v) =>
                            updateRow(row.id, { type: v as MembershipType })
                          }
                        >
                          <SelectTrigger
                            className={cn(
                              "h-9",
                              row.errors.type && errorInputClass,
                            )}
                          >
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {membershipTypeOptions.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {row.errors.type && (
                          <p className="mt-1 text-xs text-destructive">
                            {row.errors.type}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 align-top">
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive-subtle hover:text-destructive"
                          aria-label="Remove row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {results && (
            <div className="space-y-3 rounded-lg border p-4 text-sm">
              <div className="flex items-center gap-2 font-medium text-success">
                <CheckCircle2 className="h-4 w-4" />
                {successCount} invite{successCount === 1 ? "" : "s"} sent
              </div>
              {errorResults.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-medium text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {errorResults.length} failed
                  </div>
                  <ul className="space-y-1 rounded-lg bg-destructive-subtle px-3 py-2 text-xs text-destructive">
                    {errorResults.map((r) => (
                      <li key={r.email}>
                        <span className="font-medium">{r.email}</span> —{" "}
                        {r.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="border-t bg-muted/20 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="h-10 rounded-lg"
          >
            {results ? "Close" : "Cancel"}
          </Button>
          {!results && (
            <Button
              type="button"
              onClick={handleSubmit}
              loading={isSubmitting}
              disabled={rows.length === 0 || hasErrors}
              className="h-10 rounded-lg px-5"
            >
              {isSubmitting
                ? "Sending..."
                : `Send ${rows.length || ""} invite${rows.length === 1 ? "" : "s"}`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
