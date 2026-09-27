// _components/patient/patient-card.tsx
"use client";

import {
  Activity,
  Droplet,
  Eye,
  Mail,
  MapPin,
  MoreVertical,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PatientRecord } from "@/lib/api/patient";
import {
  calculateAge,
  getFullName,
  getInitials,
  getLocationLabel,
  getRegisteredByLabel,
  isTransferredOut,
  statusBadgeVariant,
} from "./util";

interface PatientCardProps {
  patient: PatientRecord;
  onView?: (patient: PatientRecord) => void;
  onEdit?: (patient: PatientRecord) => void;
  onChangeStatus?: (patient: PatientRecord) => void;
  onDelete?: (patient: PatientRecord) => void;
}

export function PatientCard({
  patient,
  onView,
  onEdit,
  onChangeStatus,
  onDelete,
}: PatientCardProps) {
  const transferredOut = isTransferredOut(patient);

  return (
    <div className="border-b border-border/60 p-4 last:border-b-0 hover:bg-muted/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex items-center gap-3 min-w-0 ${transferredOut ? "" : "cursor-pointer"}`}
          onClick={transferredOut ? undefined : () => onView?.(patient)}
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-xs font-bold text-white shadow-md">
            {getInitials(patient)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground hover:text-sky-600 transition-colors truncate">
              {getFullName(patient)}
            </p>
            <p className="text-[10px] font-mono text-muted-foreground">
              {patient.medicalRecordNo}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            variant={statusBadgeVariant(patient.status)}
            className="text-[10px] font-semibold"
            onClick={transferredOut ? undefined : () => onChangeStatus?.(patient)}
          >
            {patient.status}
          </Badge>

          {!transferredOut && <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-7 rounded-lg">
                <MoreVertical className="size-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 rounded-xl shadow-lg">
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onView?.(patient)}
              >
                <Eye className="size-3.5 text-sky-500" />
                View Full Record
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onEdit?.(patient)}
              >
                <Pencil className="size-3.5 text-teal-500" />
                Edit Details
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onChangeStatus?.(patient)}
              >
                <Activity className="size-3.5 text-amber-500" />
                Change Status
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                onClick={() => onDelete?.(patient)}
              >
                <Trash2 className="size-3.5" />
                Delete Record
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
        <div>
          <p className="text-[10px] text-muted-foreground">Demographics</p>
          <p className="font-medium text-foreground">
            {patient.gender} · {calculateAge(patient.dateOfBirth)}y
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground">Blood / Genotype</p>
          <div className="flex items-center gap-1 font-medium text-foreground">
            <Droplet className="size-3 text-rose-500" />
            <span>{patient.bloodGroup || "—"}</span>
            <span className="text-muted-foreground">/ {patient.genotype || "—"}</span>
          </div>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] text-muted-foreground">Contact</p>
          <div className="flex items-center gap-1.5 text-foreground">
            <Phone className="size-3 text-muted-foreground" />
            <span>{patient.phone || "No phone"}</span>
          </div>
          {patient.email && (
            <div className="flex items-center gap-1.5 text-foreground mt-0.5">
              <Mail className="size-3 text-muted-foreground" />
              <span className="truncate">{patient.email}</span>
            </div>
          )}
        </div>
        <div className="col-span-2">
          <p className="text-[10px] text-muted-foreground">Location</p>
          <div className="flex items-center gap-1.5 text-foreground">
            <MapPin className="size-3 text-muted-foreground" />
            <span>{getLocationLabel(patient)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PatientCardList({
  patients,
  onView,
  onEdit,
  onChangeStatus,
  onDelete,
}: {
  patients: PatientRecord[];
  onView?: (patient: PatientRecord) => void;
  onEdit?: (patient: PatientRecord) => void;
  onChangeStatus?: (patient: PatientRecord) => void;
  onDelete?: (patient: PatientRecord) => void;
}) {
  return (
    <div className="divide-y divide-border/60">
      {patients?.map((patient) => (
        <PatientCard
          key={patient.id}
          patient={patient}
          onView={onView}
          onEdit={onEdit}
          onChangeStatus={onChangeStatus}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
