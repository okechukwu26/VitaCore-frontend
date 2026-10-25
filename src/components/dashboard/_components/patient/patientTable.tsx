// _components/patient/patient-table.tsx
"use client";

import { useState } from "react";
import {
  Activity,
  Droplet,
  Eye,
  MapPin,
  Mail,
  MoreVertical,
  Pencil,
  Phone,
  Trash2,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { PatientCardList } from "./patient-card";
import { ImageSwiperDialog } from "@/components/ui/imageSwipperDialog";

interface PatientTableProps {
  patients: PatientRecord[];
  isLoading?: boolean;
  onView?: (patient: PatientRecord) => void;
  onEdit?: (patient: PatientRecord) => void;
  onChangeStatus?: (patient: PatientRecord) => void;
  onDelete?: (patient: PatientRecord) => void;
}

export function PatientTable({
  patients,
  isLoading,
  onView,
  onEdit,
  onChangeStatus,
  onDelete,
}: PatientTableProps) {
  const [viewingPhoto, setViewingPhoto] = useState<PatientRecord | null>(null);

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center justify-between">
          <span>Enrolled Patients</span>
          <Badge variant="secondary" className="text-xs font-semibold">
            {patients?.length ?? 0} Results
          </Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Directly access clinical records, triage vitals, and consultation histories.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="px-6 py-12 text-center text-muted-foreground">
            <div className="animate-spin size-6 border-2 border-sky-500 border-t-transparent rounded-full mx-auto mb-2" />
            <p className="text-xs">Loading patient directory...</p>
          </div>
        ) : !patients || patients.length === 0 ? (
          <div className="px-6 py-12 text-center text-muted-foreground">
            <Users className="size-8 mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-sm">No patients found</p>
            <p className="text-xs">
              Try adjusting your search criteria or register a new patient.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop / tablet table — hidden below md */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 text-muted-foreground uppercase font-bold text-[10px] tracking-wider border-y border-border/60">
                  <tr>
                    <th className="px-6 py-3">Patient Name & MRN</th>
                    <th className="px-4 py-3">Demographics</th>
                    <th className="px-4 py-3">Blood / Genotype</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Registered By</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {patients.map((patient) => (
                    <tr
                      key={patient.id}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div
                          className={`flex items-center gap-3 ${isTransferredOut(patient) ? "" : "cursor-pointer"}`}
                          onClick={isTransferredOut(patient) ? undefined : () => onView?.(patient)}
                        >
                          {patient.patientImage ? (
                            <button
                              type="button"
                              className="size-9 shrink-0 overflow-hidden rounded-xl shadow-xs ring-offset-background transition hover:ring-2 hover:ring-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                              onClick={(event) => {
                                event.stopPropagation();
                                setViewingPhoto(patient);
                              }}
                              aria-label={`View ${getFullName(patient)}'s photo`}
                            >
                              <img
                                src={patient.patientImage}
                                alt={`${getFullName(patient)} profile`}
                                className="size-full object-cover"
                              />
                            </button>
                          ) : (
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 text-[11px] font-bold text-white shadow-xs">
                              {getInitials(patient)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-foreground group-hover:text-sky-600 transition-colors">
                              {getFullName(patient)}
                            </p>
                            <p className="text-[10px] font-mono text-muted-foreground">
                              {patient.medicalRecordNo}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">
                          {patient.gender} · {calculateAge(patient.dateOfBirth)}y
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {patient.maritalStatus ?? "—"}
                          {patient.nationality ? ` · ${patient.nationality}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5">
                          <Droplet className="size-3 text-rose-500" />
                          <span className="font-semibold text-foreground">
                            {patient.bloodGroup || "—"}
                          </span>
                          <span className="text-muted-foreground">
                            / {patient.genotype || "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Phone className="size-3" />
                          <span>{patient.phone || "—"}</span>
                        </div>
                        {patient.email && (
                          <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5">
                            <Mail className="size-3" />
                            <span className="truncate max-w-[140px]">
                              {patient.email}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <MapPin className="size-3" />
                          <span>{getLocationLabel(patient)}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {patient.primaryLocation?.name}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {getRegisteredByLabel(patient)}
                      </td>
                      <td className="px-4 py-4">
                        <Badge
                          variant={statusBadgeVariant(patient.status)}
                          className="text-[10px] font-semibold"
                          onClick={isTransferredOut(patient) ? undefined : () => onChangeStatus?.(patient)}
                        >
                          {patient.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {!isTransferredOut(patient) && <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 rounded-lg"
                            >
                              <MoreVertical className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-44 rounded-xl shadow-lg"
                          >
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list — hidden md and up */}
            <div className="md:hidden">
              <PatientCardList
                patients={patients}
                onView={onView}
                onEdit={onEdit}
                onChangeStatus={onChangeStatus}
                onDelete={onDelete}
              />
            </div>
          </>
        )}
      </CardContent>
      {viewingPhoto?.patientImage && (
        <ImageSwiperDialog
          open
          onOpenChange={(open) => !open && setViewingPhoto(null)}
          images={[
            {
              id: viewingPhoto.id,
              url: viewingPhoto.patientImage,
              alt: `${getFullName(viewingPhoto)} profile`,
            },
          ]}
          title={`${getFullName(viewingPhoto)} — Patient Photo`}
        />
      )}
    </Card>
  );
}
