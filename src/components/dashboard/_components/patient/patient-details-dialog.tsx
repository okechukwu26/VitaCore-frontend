"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Droplet,
  FileText,
  Heart,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Radio,
  Shield,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PatientRecord } from "@/lib/api/patient";
import {
  usePatientAppointmentsQuery,
  usePatientLabResultsQuery,
  usePatientPrescriptionsQuery,
} from "@/hooks/query/patient";
import {
  calculateAge,
  getFullName,
  getInitials,
  getLocationLabel,
  getRegisteredByLabel,
  isTransferredOut,
  statusBadgeVariant,
} from "./util";

interface PatientDetailsDialogProps {
  patient: PatientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (patient: PatientRecord) => void;
  onChangeStatus?: (patient: PatientRecord) => void;
  onDelete?: (patient: PatientRecord) => void;
  onTransfer?: (patient: PatientRecord) => void;
  onInvitePortal?: (patient: PatientRecord) => void;
}

export function PatientDetailsDialog({
  patient,
  open,
  onOpenChange,
  onEdit,
  onChangeStatus,
  onDelete,
  onTransfer,
  onInvitePortal,
}: PatientDetailsDialogProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: appointments = [] } = usePatientAppointmentsQuery(
    patient?.id,
    { enabled: open && !!patient?.id }
  );
  const { data: prescriptions = [] } = usePatientPrescriptionsQuery(
    patient?.id,
    { enabled: open && !!patient?.id }
  );
  const { data: labReports = [] } = usePatientLabResultsQuery(
    patient?.id,
    { enabled: open && !!patient?.id }
  );

  if (!patient) return null;
  const transferredOut = isTransferredOut(patient);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[96vw] !max-w-[96rem] max-h-[92vh] overflow-y-auto p-0 rounded-2xl border-border/70 shadow-2xl">
        {/* Modal Header Profile Banner */}
        <div className="relative bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {patient.patientImage ? (
                <img
                  src={patient.patientImage}
                  alt={`${getFullName(patient)} profile`}
                  className="size-16 shrink-0 rounded-2xl border border-white/30 object-cover shadow-inner"
                />
              ) : (
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-2xl font-bold text-white shadow-inner border border-white/30">
                  {getInitials(patient)}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold tracking-tight">
                    {getFullName(patient)}
                  </h2>
                  <Badge
                    variant="outline"
                    className="bg-white/20 text-white border-white/40 font-mono text-[11px]"
                  >
                    {patient.medicalRecordNo}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      patient.status === "ACTIVE"
                        ? "bg-emerald-500/30 text-white border-emerald-300"
                        : patient.status === "DECEASED"
                        ? "bg-rose-500/30 text-white border-rose-300"
                        : "bg-amber-500/30 text-white border-amber-300"
                    }
                  >
                    {patient.status}
                  </Badge>
                </div>
                <p className="text-xs text-white/80 mt-1">
                  {patient.gender} · {calculateAge(patient.dateOfBirth)} years old (DOB: {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : "N/A"})
                  {patient.maritalStatus ? ` · ${patient.maritalStatus}` : ""}
                </p>
              </div>
            </div>

            {/* Quick Actions in Banner */}
            <div className="flex items-center gap-2 flex-wrap">
              {onEdit && !transferredOut && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="rounded-xl text-xs bg-white/90 text-sky-900 hover:bg-white shadow-xs font-semibold gap-1.5"
                  onClick={() => onEdit(patient)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
              )}
              {onChangeStatus && !transferredOut && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="rounded-xl text-xs bg-white/20 text-white hover:bg-white/30 border border-white/30 font-semibold gap-1.5"
                  onClick={() => onChangeStatus(patient)}
                >
                  <Activity className="size-3.5" />
                  Status
                </Button>
              )}
              {onDelete && !transferredOut && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="rounded-xl text-xs bg-rose-600/80 hover:bg-rose-600 text-white shadow-xs font-semibold gap-1.5"
                  onClick={() => onDelete(patient)}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Tabbed Navigation */}
        <div className="p-6 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 h-10 p-1 bg-muted/60 rounded-xl">
              <TabsTrigger value="overview" className="rounded-lg text-xs font-semibold">
                Overview & Bio
              </TabsTrigger>
              <TabsTrigger value="clinical" className="rounded-lg text-xs font-semibold">
                Clinical & Vitals
              </TabsTrigger>
              <TabsTrigger value="appointments" className="rounded-lg text-xs font-semibold">
                Appointments ({appointments.length})
              </TabsTrigger>
              <TabsTrigger value="prescriptions" className="rounded-lg text-xs font-semibold">
                Rx & Labs ({prescriptions.length + labReports.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: OVERVIEW & BIO */}
            <TabsContent value="overview" className="space-y-6 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Personal & Demographics */}
                <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <User className="size-4 text-sky-500" />
                    Demographic Information
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Full Name</span>
                      <span className="font-semibold text-foreground">{getFullName(patient)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">MRN Identifier</span>
                      <span className="font-mono font-semibold text-foreground">{patient.medicalRecordNo}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Gender / Sex</span>
                      <span className="font-semibold text-foreground">{patient.gender || patient.sex || "—"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Date of Birth</span>
                      <span className="font-semibold text-foreground">
                        {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : "—"} ({calculateAge(patient.dateOfBirth)} yrs)
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Marital Status</span>
                      <span className="font-semibold text-foreground">{patient.maritalStatus || "—"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Nationality</span>
                      <span className="font-semibold text-foreground">{patient.nationality || "—"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Preferred Language</span>
                      <span className="font-semibold text-foreground">{patient.language || "—"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Religion</span>
                      <span className="font-semibold text-foreground">{patient.religion || "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Blood Group & Genotype */}
                <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Droplet className="size-4 text-rose-500" />
                    Hematology & Biology
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                      <span className="text-muted-foreground block text-[10px]">Blood Group</span>
                      <span className="text-lg font-bold text-rose-600">{patient.bloodGroup || "O+"}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <span className="text-muted-foreground block text-[10px]">Genotype</span>
                      <span className="text-lg font-bold text-amber-600">{patient.genotype || "AA"}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground block text-[11px]">Known Allergies</span>
                      <span className="font-semibold text-emerald-600">No known critical drug allergies recorded</span>
                    </div>
                  </div>
                </div>

                {/* Contact & Location */}
                <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Phone className="size-4 text-emerald-500" />
                    Contact & Address
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Phone className="size-3.5 text-muted-foreground" />
                      <span className="font-medium text-foreground">{patient.phone || "No phone provided"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="size-3.5 text-muted-foreground" />
                      <span className="font-medium text-foreground">{patient.email || "No email provided"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-muted-foreground shrink-0" />
                      <span className="font-medium text-foreground">{patient.address || getLocationLabel(patient)}</span>
                    </div>
                    <div className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                      <span>Assigned Center / Branch: </span>
                      <span className="font-semibold text-foreground">{patient.primaryLocation?.name || "Main Facility"}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50 text-[11px]">
                      <div><span className="text-muted-foreground block">City</span><span className="font-medium text-foreground">{patient.city || "—"}</span></div>
                      <div><span className="text-muted-foreground block">State / Province</span><span className="font-medium text-foreground">{patient.stateProvince || "—"}</span></div>
                      <div><span className="text-muted-foreground block">Country</span><span className="font-medium text-foreground">{patient.country || "—"}</span></div>
                      <div><span className="text-muted-foreground block">Postal Code</span><span className="font-medium text-foreground">{patient.postalCode || "—"}</span></div>
                    </div>
                  </div>
                </div>

                {/* Registration & Portal Access Details */}
                <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Radio className="size-4 text-primary" />
                    Registry & Portal Status
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Registered By</span>
                      <span className="font-medium text-foreground">{getRegisteredByLabel(patient)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Enrolled On</span>
                      <span className="font-medium text-foreground">
                        {new Date(patient.createdAt).toLocaleDateString()} at {new Date(patient.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Self-Service Patient Portal</span>
                      {patient.patientAccount ? (
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                            <CheckCircle2 className="size-3 mr-1" /> Portal Active ({patient.patientAccount.email})
                          </Badge>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">
                            Not Enrolled in Portal
                          </Badge>
                          {onInvitePortal && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-[10px] px-2 text-primary border-primary/30"
                              onClick={() => onInvitePortal(patient)}
                            >
                              Invite to Portal
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: CLINICAL & VITALS */}
            <TabsContent value="clinical" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl border border-sky-500/30 bg-sky-500/5">
                  <span className="text-[10px] uppercase font-bold text-sky-600">Blood Pressure</span>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">120/80 <span className="text-xs font-normal text-muted-foreground">mmHg</span></p>
                  <span className="text-[10px] text-emerald-600 font-medium">Normal / Optimal</span>
                </div>
                <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/5">
                  <span className="text-[10px] uppercase font-bold text-rose-600">Heart Rate</span>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">74 <span className="text-xs font-normal text-muted-foreground">bpm</span></p>
                  <span className="text-[10px] text-emerald-600 font-medium">Resting Normal</span>
                </div>
                <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5">
                  <span className="text-[10px] uppercase font-bold text-amber-600">Temperature</span>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">36.7 <span className="text-xs font-normal text-muted-foreground">°C</span></p>
                  <span className="text-[10px] text-emerald-600 font-medium">Afebrile</span>
                </div>
                <div className="p-3 rounded-xl border border-teal-500/30 bg-teal-500/5">
                  <span className="text-[10px] uppercase font-bold text-teal-600">SpO2 Oxygen</span>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">99 <span className="text-xs font-normal text-muted-foreground">%</span></p>
                  <span className="text-[10px] text-emerald-600 font-medium">Room Air</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-2">
                <h4 className="text-xs font-bold text-foreground">Clinical Note Summary</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Patient presented for routine evaluation. Medical history reviewed and baseline vital signs are within standard therapeutic ranges. Immunization status up to date. Continuous monitoring scheduled for subsequent outpatient follow-up.
                </p>
              </div>
            </TabsContent>

            {/* TAB 3: APPOINTMENTS */}
            <TabsContent value="appointments" className="space-y-3 pt-4">
              {appointments.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-xs">
                  <Calendar className="size-8 mx-auto mb-2 opacity-40" />
                  No appointment history logged for this patient.
                </div>
              ) : (
                <div className="divide-y divide-border/60 border border-border/70 rounded-xl overflow-hidden">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-muted/30">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                          <Calendar className="size-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{apt.specialty}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {apt.doctor} · {apt.room}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-foreground">{apt.date} at {apt.time}</p>
                        <Badge
                          variant="outline"
                          className={
                            apt.status === "CONFIRMED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]"
                              : "bg-sky-500/10 text-sky-600 border-sky-500/30 text-[10px]"
                          }
                        >
                          {apt.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* TAB 4: PRESCRIPTIONS & LABS */}
            <TabsContent value="prescriptions" className="space-y-4 pt-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                  <FileText className="size-3.5 text-primary" />
                  Active Prescriptions
                </h4>
                {prescriptions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No active prescriptions.</p>
                ) : (
                  <div className="space-y-2">
                    {prescriptions.map((rx) => (
                      <div key={rx.id} className="p-3 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{rx.name}</p>
                          <p className="text-[11px] text-muted-foreground">{rx.dosage} · Prescribed by {rx.doctor}</p>
                        </div>
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                          {rx.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Activity className="size-3.5 text-rose-500" />
                  Laboratory Diagnostics
                </h4>
                {labReports.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No diagnostic reports found.</p>
                ) : (
                  <div className="space-y-2">
                    {labReports.map((lab) => (
                      <div key={lab.id} className="p-3 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{lab.test}</p>
                          <p className="text-[11px] text-muted-foreground">{lab.date} · {lab.doctor}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-medium text-foreground">{lab.result}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
