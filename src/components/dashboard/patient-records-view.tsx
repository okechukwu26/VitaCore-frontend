"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  UserPlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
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

const STATUS_FILTERS = [
  { value: "ALL", label: "All patients" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "DECEASED", label: "Deceased" },
  { value: "TRANSFERRED_OUT", label: "Transferred out" },
] as const;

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
      {/* Page header */}
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Patient registry
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search patient records, open their medical history, and register new
            patients.{" "}
            <span className="tabular-nums">{total}</span>{" "}
            {total === 1 ? "patient" : "patients"} enrolled.
          </p>
        </div>

        {canRegisterPatient && (
          <Button
            onClick={() => setIsRegisterModalOpen(true)}
            className="h-10 w-full sm:h-9 sm:w-auto"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Register patient
          </Button>
        )}
      </header>

      {/* Search and filters */}
      <div className="space-y-4 rounded-lg border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Search patients"
              placeholder="Search by name, MRN, or phone"
              value={query.search || ""}
              onChange={(e) => updateQuery({ search: e.target.value, page: 1 })}
              className="h-10 pl-9"
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              value={query.gender || "ALL"}
              onValueChange={(val) =>
                updateQuery({
                  gender: val === "ALL" ? undefined : val,
                  page: 1,
                })
              }
            >
              <SelectTrigger className="h-10 w-full" aria-label="Filter by gender">
                <SelectValue placeholder="All genders" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All genders</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap items-center gap-2 border-t pt-4"
        >
          <span className="mr-1 text-sm text-muted-foreground">Status</span>
          {STATUS_FILTERS.map((st) => {
            const selected =
              currentStatusFilter === st.value ||
              (st.value === "ALL" && !query.status);
            return (
              <button
                key={st.value}
                type="button"
                aria-pressed={selected}
                onClick={() => handleStatusFilterChange(st.value)}
                className={cn(
                  "h-9 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Patient table */}
      <PatientTable
        patients={patients}
        isLoading={isLoading}
        onView={(p) => setSelectedPatientForView(p)}
        onEdit={(p) => setSelectedPatientForEdit(p)}
        onChangeStatus={(p) => setSelectedPatientForStatus(p)}
        onDelete={(p) => setSelectedPatientForDelete(p)}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex flex-col items-center justify-between gap-3 sm:flex-row"
        >
          <p className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground tabular-nums">{query.page}</span>{" "}
            of{" "}
            <span className="font-medium text-foreground tabular-nums">
              {calculatedTotalPages}
            </span>
            {" · "}
            <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
            patients
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="h-9 px-3"
              disabled={query.page <= 1}
              onClick={() => updateQuery({ page: query.page - 1 })}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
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
                  const current = query.page === pageNum;
                  return (
                    <Button
                      key={pageNum}
                      variant={current ? "default" : "outline"}
                      aria-current={current ? "page" : undefined}
                      aria-label={`Page ${pageNum}`}
                      className="size-9 p-0 tabular-nums"
                      onClick={() => updateQuery({ page: pageNum })}
                    >
                      {pageNum}
                    </Button>
                  );
                },
              )}
            </div>
            <Button
              variant="outline"
              className="h-9 px-3"
              disabled={query.page >= calculatedTotalPages}
              onClick={() => updateQuery({ page: query.page + 1 })}
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </nav>
      )}

      {/* Dialogs */}
      <RegisterPatientDialog
        open={isRegisterModalOpen}
        newPatient={newPatient}
        onChange={(e: any) => setNewPatient(e)}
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