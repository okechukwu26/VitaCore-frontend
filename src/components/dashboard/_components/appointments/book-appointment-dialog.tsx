"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Building2,
  MapPin,
  Clock,
  User,
  FileText,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useGetAllLocations } from "@/hooks/query/location";
import { useGetDepartmentByLocationId } from "@/hooks/query/department";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useBookAppointmentMutation } from "@/hooks/mutation/appointments";
import { useStaffProfilesQuery } from "@/hooks/query/operations";
import type { BookAppointmentInput } from "@/interface/appointment";

export function getStaffClinicalRoleInfo(staff: any): {
  isClinician: boolean;
  isDoctor: boolean;
  displayName: string;
  displayRole: string;
} {
  const roles: Array<{ code?: string | null; name?: string | null }> =
    staff?.membership?.roles?.map((r: any) => r?.role).filter(Boolean) || [];

  const roleCodes = roles.map((r) => (r.code || "").toUpperCase());
  const roleNames = roles.map((r) => r.name || "");
  const jobTitle = (staff?.jobTitle || "").trim();
  const specialty = (staff?.specialty || "").trim();
  const licenseNumber = (staff?.licenseNumber || "").trim();

  const combinedMeta = `${jobTitle} ${specialty} ${roleCodes.join(" ")} ${roleNames.join(" ")}`.toLowerCase();

  const isDoctor =
    roleCodes.includes("DOCTOR") ||
    /doctor|physician|surgeon|consultant|specialist|pediatrician|cardiologist|gynecologist|obstetrician|oncologist|orthopedic|neurologist|psychiatrist|dermatologist|pathologist|gp\b|general\s*practitioner|resident\b/i.test(
      combinedMeta,
    );

  const isClinician =
    isDoctor ||
    roleCodes.includes("NURSE") ||
    roleCodes.includes("WARD_NURSE") ||
    roleCodes.includes("THEATRE_NURSE") ||
    roleCodes.includes("PHARMACIST") ||
    roleCodes.includes("LAB_TECH") ||
    roleCodes.includes("RADIOLOGIST") ||
    Boolean(licenseNumber) ||
    /nurse|matron|midwife|clinical|practitioner|therapist|physiotherapist/i.test(
      combinedMeta,
    );

  let displayRole = "Clinical Staff";
  if (isDoctor) {
    if (jobTitle && /doctor|physician|surgeon|consultant|specialist|pediatrician|cardiologist|gynecologist|oncologist|neurologist/i.test(jobTitle)) {
      displayRole = jobTitle;
    } else if (specialty) {
      displayRole = `Doctor • ${specialty}`;
    } else {
      displayRole = "Attending Doctor";
    }
  } else {
    const clinicalRoleObj = roles.find((r) =>
      /nurse|matron|midwife|clinical|practitioner|therapist|pharmacist|radiologist/i.test(r.name || ""),
    );
    if (jobTitle && !/admin|receptionist|billing|cashier|manager/i.test(jobTitle)) {
      displayRole = jobTitle;
    } else if (clinicalRoleObj?.name) {
      displayRole = clinicalRoleObj.name;
    } else if (specialty) {
      displayRole = specialty;
    } else {
      displayRole = "Nurse / Clinician";
    }
  }

  const user = staff?.membership?.user;
  const rawName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : (staff?.jobTitle || staff?.employeeNo || "Staff Member");

  const displayName = isDoctor
    ? (rawName.toLowerCase().startsWith("dr.") || rawName.toLowerCase().startsWith("dr ")
        ? rawName
        : `Dr. ${rawName}`)
    : rawName;

  return {
    isClinician,
    isDoctor,
    displayName,
    displayRole,
  };
}

interface BookAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function BookAppointmentDialog({
  open,
  onOpenChange,
  onSuccess,
}: BookAppointmentDialogProps) {
  const [locationId, setLocationId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [clinicianId, setClinicianId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  // Queries
  const { data: locations = [], isLoading: loadingLocations } =
    useGetAllLocations();
  const { data: patients = [], isLoading: loadingPatients } =
    usePatientsQuery();
  const {
    data: departments = [],
    isLoading: loadingDepartments,
    isFetching: fetchingDepartments,
  } = useGetDepartmentByLocationId(locationId, {
    enabled: Boolean(locationId),
  });
  const { data: staffProfilesData, isLoading: loadingStaffProfiles } =
    useStaffProfilesQuery();
  const staffProfiles = staffProfilesData?.data?.result ?? [];

  const locationStaff = staffProfiles.filter((staff) => {
    const userId = staff.membership?.user?.id;
    if (!userId) return false;
    if (staff.isActive === false) return false;
    const matchesLoc =
      !locationId ||
      staff.locationId === locationId ||
      staff.membership?.primaryLocation?.id === locationId;
    const matchesDept =
      !departmentId ||
      staff.departmentId === departmentId ||
      staff.membership?.primaryDepartment?.id === departmentId;
    return matchesLoc && matchesDept;
  });

  // Filter strictly to clinical staff (Doctors, Specialists, Nurse Practitioners).
  // Non-clinical roles (Superadmin, Admin, Receptionist, Billing) are never shown unless they are also qualified clinicians.
  const availableClinicians = locationStaff.filter((staff) => {
    const { isClinician } = getStaffClinicalRoleInfo(staff);
    return isClinician;
  });

  // Mutation
  const bookMutation = useBookAppointmentMutation({
    onSuccess: () => {
      onOpenChange(false);
      resetForm();
      if (onSuccess) onSuccess();
    },
  });

  function resetForm() {
    setLocationId("");
    setDepartmentId("");
    setPatientId("");
    setClinicianId("");
    setScheduledAt("");
    setDurationMinutes(30);
    setReason("");
    setNotes("");
  }

  // Handle Location change - reset department
  function handleLocationChange(newLocationId: string) {
    setLocationId(newLocationId);
    setDepartmentId(""); // Reset department selection whenever location changes
    setClinicianId("");
  }

  function handleDepartmentChange(newDepartmentId: string) {
    setDepartmentId(newDepartmentId);
    setClinicianId("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!locationId) {
      toast.error("Please select a facility location first");
      return;
    }
    if (!patientId) {
      toast.error("Please select a patient");
      return;
    }
    if (!clinicianId) {
      toast.error("Please select the doctor or specialist who will attend this appointment");
      return;
    }
    if (!scheduledAt) {
      toast.error("Please specify a scheduled date and time");
      return;
    }

    const payload: BookAppointmentInput = {
      locationId,
      departmentId: departmentId || undefined,
      patientId,
      clinicianId,
      scheduledAt: new Date(scheduledAt).toISOString(),
      durationMinutes: Number(durationMinutes) || 30,
      reason: reason.trim() || "General Consultation",
      notes: notes.trim() || undefined,
    };

    bookMutation.mutate(payload);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) resetForm();
        onOpenChange(val);
      }}
    >
      <DialogContent className="max-w-lg rounded-2xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarCheck className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold">
                  Book New Appointment
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Select facility location first to populate available departments, then schedule patient visit.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            {/* 1. Location FIRST (as explicitly requested) */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <MapPin className="size-3.5 text-primary" />
                Facility Location <span className="text-destructive">*</span>
              </Label>
              <Select
                value={locationId}
                onValueChange={handleLocationChange}
                disabled={loadingLocations || bookMutation.isPending}
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                  <SelectValue
                    placeholder={
                      loadingLocations
                        ? "Loading facility locations..."
                        : "Select healthcare location..."
                    }
                  />
                </SelectTrigger>
                <SelectContent className="max-h-60 rounded-xl">
                  {locations.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      No locations found
                    </div>
                  ) : (
                    locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        <div className="flex flex-col text-left py-0.5">
                          <span className="font-semibold text-foreground text-xs">
                            {loc.name}
                          </span>
                          {loc.city?.name && (
                            <span className="text-[10px] text-muted-foreground">
                              {loc.city.name}{loc.state?.name ? `, ${loc.state.name}` : ""}
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* 2. Department (Dynamically fetched based on selected location) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5 text-xs font-semibold">
                  <Building2 className="size-3.5 text-primary" />
                  Department
                </Label>
                {fetchingDepartments && (
                  <span className="flex items-center gap-1 text-[10px] text-primary animate-pulse font-medium">
                    <Loader2 className="size-3 animate-spin" />
                    Fetching departments...
                  </span>
                )}
              </div>
              <Select
                value={departmentId}
                onValueChange={handleDepartmentChange}
                disabled={
                  !locationId ||
                  fetchingDepartments ||
                  loadingDepartments ||
                  bookMutation.isPending
                }
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                  <SelectValue
                    placeholder={
                      !locationId
                        ? "Select a facility location first"
                        : departments.length === 0
                        ? "No departments registered for this location"
                        : "Choose department (optional)"
                    }
                  />
                </SelectTrigger>
                <SelectContent className="max-h-60 rounded-xl">
                  {departments.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      No departments configured for this facility
                    </div>
                  ) : (
                    departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        <div className="flex items-center gap-2 py-0.5 text-left">
                          <Stethoscope className="size-3 text-muted-foreground" />
                          <span className="font-semibold text-foreground text-xs">
                            {dept.name}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* 3. Required attending clinician, scoped to the selected facility/department */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <Stethoscope className="size-3.5 text-primary" />
                Attending Doctor / Specialist <span className="text-destructive">*</span>
              </Label>
              <Select
                value={clinicianId}
                onValueChange={setClinicianId}
                disabled={!locationId || loadingStaffProfiles || bookMutation.isPending}
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                  <SelectValue
                    placeholder={
                      !locationId
                        ? "Select a facility location first"
                        : loadingStaffProfiles
                          ? "Loading clinicians..."
                          : availableClinicians.length === 0
                            ? "No licensed clinicians assigned to this facility"
                            : "Choose the clinician who will attend"
                    }
                  />
                </SelectTrigger>
                <SelectContent className="max-h-60 rounded-xl">
                  {availableClinicians.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      No registered clinicians (Doctor, Specialist, or Nurse Practitioner) found for this facility/department.
                    </div>
                  ) : (
                    availableClinicians.map((staff) => {
                      const uId = staff.membership?.user?.id ?? staff.id;
                      const { displayName, displayRole } = getStaffClinicalRoleInfo(staff);
                      const deptName =
                        staff.department?.name ||
                        staff.membership?.primaryDepartment?.name ||
                        "";
                      return (
                        <SelectItem key={uId} value={uId}>
                          <div className="flex flex-col py-0.5 text-left">
                            <span className="font-semibold text-foreground text-xs">
                              {displayName}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {displayRole}
                              {deptName ? ` • ${deptName}` : ""}
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* 4. Patient Selector */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <User className="size-3.5 text-primary" />
                Patient <span className="text-destructive">*</span>
              </Label>
              <Select
                value={patientId}
                onValueChange={setPatientId}
                disabled={loadingPatients || bookMutation.isPending}
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                  <SelectValue
                    placeholder={
                      loadingPatients
                        ? "Loading patient directory..."
                        : "Select patient..."
                    }
                  />
                </SelectTrigger>
                <SelectContent className="max-h-60 rounded-xl">
                  {patients.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      No patients enrolled yet
                    </div>
                  ) : (
                    patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex flex-col text-left py-0.5">
                          <span className="font-semibold text-foreground text-xs">
                            {p.firstName} {p.lastName}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            MRN: {p.medicalRecordNo || "N/A"} {p.phone ? `• ${p.phone}` : ""}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* 5. Date & Time and Duration */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs font-semibold">
                  <Clock className="size-3.5 text-primary" />
                  Date & Time <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="datetime-local"
                  className="h-10 rounded-xl bg-background/70 text-xs"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  disabled={bookMutation.isPending}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs font-semibold">
                  <Clock className="size-3.5 text-primary" />
                  Duration
                </Label>
                <Select
                  value={String(durationMinutes)}
                  onValueChange={(val) => setDurationMinutes(Number(val))}
                  disabled={bookMutation.isPending}
                >
                  <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes (Standard)</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 Hour (Comprehensive)</SelectItem>
                    <SelectItem value="90">1.5 Hours</SelectItem>
                    <SelectItem value="120">2 Hours (Procedure)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 6. Reason for Visit */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <FileText className="size-3.5 text-primary" />
                Reason for Visit
              </Label>
              <Input
                placeholder="e.g. Hypertension follow-up, Routine prenatal check, Fever & chills"
                className="h-10 rounded-xl bg-background/70 text-xs"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={bookMutation.isPending}
              />
            </div>

            {/* 7. Clinical / Booking Notes */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <FileText className="size-3.5 text-muted-foreground" />
                Clinical Notes (Optional)
              </Label>
              <Textarea
                placeholder="Special notes, allergies, symptoms, or caregiver instructions..."
                className="rounded-xl bg-background/70 text-xs min-h-[70px]"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={bookMutation.isPending}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
              disabled={bookMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={bookMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg"
            >
              {bookMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Booking Appointment...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
