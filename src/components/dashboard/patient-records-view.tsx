"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  Search,
  UserPlus,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth-store";
import { useGetPaginatedPatients } from "@/hooks/query/patient";
import { RegisterPatientDialog } from "./_components/patient/registerPatientDialog";
import { PatientTable } from "./_components/patient/patientTable";
import { PatientDetailsDialog } from "./_components/patient/patient-details-dialog";
import { EditPatientDialog } from "./_components/patient/edit-patient-dialog";
import { DeletePatientDialog } from "./_components/patient/delete-patient-dialog";
import { ChangePatientStatusDialog } from "./_components/patient/change-patient-status-dialog";
import type { PatientRecord } from "@/lib/api/patient";
import {
  initialNewPatientForm,
  type NewPatientForm,
} from "./_components/patient/types";

export function PatientRecordsView() {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());

  const canRegisterPatient =
    isOwnerOrAdmin || hasPermission("patient:register");

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState<NewPatientForm>(
    initialNewPatientForm,
  );

  // Selected patient state for modals
  const [selectedPatientForView, setSelectedPatientForView] =
    useState<PatientRecord | null>(null);
  const [selectedPatientForEdit, setSelectedPatientForEdit] =
    useState<PatientRecord | null>(null);
  const [selectedPatientForStatus, setSelectedPatientForStatus] =
    useState<PatientRecord | null>(null);
  const [selectedPatientForDelete, setSelectedPatientForDelete] =
    useState<PatientRecord | null>(null);

  // Paginated query
  const { data, isLoading, query, updateQuery } = useGetPaginatedPatients();

  const patients = (data?.data?.result ?? []) as PatientRecord[];
  const total = data?.data?.totalInDb ?? 0;
  const calculatedTotalPages = Math.ceil(total / (query.limit || 10)) || 1;
  const totalPages = data?.data?.totalInDb
    ? Math.min(data.data.totalInDb, calculatedTotalPages)
    : calculatedTotalPages;

  const currentStatusFilter = query.status || "ALL";

  function handleStatusFilterChange(status: string) {
    updateQuery({
      status: status === "ALL" ? undefined : status,
      page: 1,
    });
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold"
            >
              <Users className="size-3.5 mr-1" />
              Patient Records & Registry
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total Enrolled: {total} Patients
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Master Patient Index (MPI)
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Search patient records, view electronic medical history (EMR), and
            enroll new in-facility patients.
          </p>
        </div>

        {canRegisterPatient && (
          <Button
            onClick={() => setIsRegisterModalOpen(true)}
            className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg self-start sm:self-auto gap-2"
          >
            <UserPlus className="size-4" />
            <span>Enroll New Patient</span>
          </Button>
        )}
      </div>

      {/* Search & Status Filters */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, MRN (e.g. MRN-2026-0842), or phone..."
                value={query.search || ""}
                onChange={(e) =>
                  updateQuery({ search: e.target.value, page: 1 })
                }
                className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
              />
            </div>

            {/* Gender Filter */}
            <div className="w-full sm:w-44">
              <Select
                value={query.gender || "ALL"}
                onValueChange={(val) =>
                  updateQuery({
                    gender: val === "ALL" ? undefined : val,
                    page: 1,
                  })
                }
              >
                <SelectTrigger
                  size="lg"
                  className="h-10 rounded-xl bg-background/60 text-xs font-semibold"
                >
                  <SelectValue placeholder="All Genders" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="ALL">All Genders</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border/50">
            <span className="text-[11px] font-bold text-muted-foreground mr-1 uppercase tracking-wider">
              Status:
            </span>
            {(
              [
                "ALL",
                "ACTIVE",
                "INACTIVE",
                "DECEASED",
                "TRANSFERRED_OUT",
              ] as const
            ).map((st) => (
              <button
                key={st}
                onClick={() => handleStatusFilterChange(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  currentStatusFilter === st || (st === "ALL" && !query.status)
                    ? "bg-sky-600 text-white shadow-xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {st === "ALL"
                  ? "All Patients"
                  : st === "TRANSFERRED_OUT"
                    ? "Transferred Out"
                    : st}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Patient Table with Dialog Triggers */}
      <PatientTable
        patients={patients}
        isLoading={isLoading}
        onView={(p) => setSelectedPatientForView(p)}
        onEdit={(p) => setSelectedPatientForEdit(p)}
        onChangeStatus={(p) => setSelectedPatientForStatus(p)}
        onDelete={(p) => setSelectedPatientForDelete(p)}
      />

      {/* Working Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-4 px-2">
          <p className="text-xs text-muted-foreground">
            Showing Page{" "}
            <span className="font-semibold text-foreground">{query.page}</span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {calculatedTotalPages}
            </span>{" "}
            · <span className="font-semibold text-foreground">{total}</span>{" "}
            total patients
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-xs gap-1 rounded-xl"
              disabled={query.page <= 1}
              onClick={() => updateQuery({ page: query.page - 1 })}
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>
            <div className="flex items-center gap-1">
              {Array.from(
                { length: Math.min(5, calculatedTotalPages) },
                (_, i) => {
                  let pageNum = i + 1;
                  if (calculatedTotalPages > 5 && query.page > 3) {
                    pageNum = query.page - 3 + i;
                    if (pageNum > calculatedTotalPages) {
                      pageNum = calculatedTotalPages - (4 - i);
                    }
                  }
                  return (
                    <Button
                      key={pageNum}
                      size="sm"
                      variant={query.page === pageNum ? "default" : "outline"}
                      className={`size-8 p-0 text-xs rounded-xl ${
                        query.page === pageNum
                          ? "bg-sky-600 text-white font-bold"
                          : "text-muted-foreground"
                      }`}
                      onClick={() => updateQuery({ page: pageNum })}
                    >
                      {pageNum}
                    </Button>
                  );
                },
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-xs gap-1 rounded-xl"
              disabled={query.page >= calculatedTotalPages}
              onClick={() => updateQuery({ page: query.page + 1 })}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <RegisterPatientDialog
        open={isRegisterModalOpen}
        newPatient={newPatient}
        onChange={(e) => setNewPatient(e)}
        onOpenChange={(value: boolean) => setIsRegisterModalOpen(value)}
      />

      <PatientDetailsDialog
        patient={selectedPatientForView}
        open={!!selectedPatientForView}
        onOpenChange={(open) => !open && setSelectedPatientForView(null)}
        onEdit={(p) => {
          setSelectedPatientForView(null);
          setSelectedPatientForEdit(p);
        }}
        onChangeStatus={(p) => {
          setSelectedPatientForView(null);
          setSelectedPatientForStatus(p);
        }}
        onDelete={(p) => {
          setSelectedPatientForView(null);
          setSelectedPatientForDelete(p);
        }}
      />

      <EditPatientDialog
        patient={selectedPatientForEdit}
        open={!!selectedPatientForEdit}
        onOpenChange={(open) => !open && setSelectedPatientForEdit(null)}
      />

      <ChangePatientStatusDialog
        patient={selectedPatientForStatus}
        open={!!selectedPatientForStatus}
        onOpenChange={(open) => !open && setSelectedPatientForStatus(null)}
      />

      <DeletePatientDialog
        patient={selectedPatientForDelete}
        open={!!selectedPatientForDelete}
        onOpenChange={(open) => !open && setSelectedPatientForDelete(null)}
      />
    </div>
  );
}
