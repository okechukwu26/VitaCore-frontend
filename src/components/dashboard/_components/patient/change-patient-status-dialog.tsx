"use client";

import { useState } from "react";
import { Activity, AlertCircle, CheckCircle2, UserCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdatePatientStatusMutation } from "@/hooks/mutation/patient";
import type { PatientRecord } from "@/lib/api/patient";
import { getFullName } from "./util";

interface ChangePatientStatusDialogProps {
  patient: PatientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangePatientStatusDialog({
  patient,
  open,
  onOpenChange,
}: ChangePatientStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<
    "ACTIVE" | "INACTIVE" | "DECEASED"
  >("ACTIVE");

  const statusMutation = useUpdatePatientStatusMutation(patient?.id ?? "");

  if (!patient) return null;

  function handleSave() {
    statusMutation.mutate(selectedStatus, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (v && patient?.status) {
          setSelectedStatus(patient.status as any);
        }
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 mb-2">
            <Activity className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold text-foreground">
            Update Patient Status
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Change clinical engagement status for{" "}
            <span className="font-semibold text-foreground">
              {getFullName(patient)} ({patient.medicalRecordNo})
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-3">
          <div
            onClick={() => setSelectedStatus("ACTIVE")}
            className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center justify-between ${
              selectedStatus === "ACTIVE"
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20"
                : "border-border/60 hover:bg-muted/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-emerald-500/20 text-emerald-600 flex items-center justify-center">
                <UserCheck className="size-4" />
              </div>
              <div>
                <p className="font-semibold text-xs">Active Patient</p>
                <p className="text-[11px] text-muted-foreground">
                  Eligible for visits, consultations, and portal access.
                </p>
              </div>
            </div>
            {selectedStatus === "ACTIVE" && (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            )}
          </div>

          <div
            onClick={() => setSelectedStatus("INACTIVE")}
            className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center justify-between ${
              selectedStatus === "INACTIVE"
                ? "border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-100 ring-2 ring-amber-500/20"
                : "border-border/60 hover:bg-muted/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-amber-500/20 text-amber-600 flex items-center justify-center">
                <UserX className="size-4" />
              </div>
              <div>
                <p className="font-semibold text-xs">Inactive Patient</p>
                <p className="text-[11px] text-muted-foreground">
                  Discharged or non-active; records preserved in archive.
                </p>
              </div>
            </div>
            {selectedStatus === "INACTIVE" && (
              <CheckCircle2 className="size-4 text-amber-600 shrink-0" />
            )}
          </div>

          <div
            onClick={() => setSelectedStatus("DECEASED")}
            className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center justify-between ${
              selectedStatus === "DECEASED"
                ? "border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-100 ring-2 ring-rose-500/20"
                : "border-border/60 hover:bg-muted/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-rose-500/20 text-rose-600 flex items-center justify-center">
                <AlertCircle className="size-4" />
              </div>
              <div>
                <p className="font-semibold text-xs">Deceased</p>
                <p className="text-[11px] text-muted-foreground">
                  Patient marked as deceased; clinical records locked.
                </p>
              </div>
            </div>
            {selectedStatus === "DECEASED" && (
              <CheckCircle2 className="size-4 text-rose-600 shrink-0" />
            )}
          </div>
        </div>

        <DialogFooter className="pt-3 border-t border-border/60">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={statusMutation.isPending}
            onClick={handleSave}
            className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
          >
            {statusMutation.isPending ? "Updating..." : "Update Status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
