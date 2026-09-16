"use client";

import { useState } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  FilePlus,
  FileText,
  Heart,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth-store";
import { useGetPaginatedPatients } from "@/hooks/query/patient";
import { useCreatePatientMutation } from "@/hooks/mutation/patient";
import { RegisterPatientDialog } from "./_components/patient/registerPatientDialog";
import { PatientTable } from "./_components/patient/patientTable";
import { PatientRecord } from "@/lib/api/patient";

export function PatientRecordsView() {
  const tenant = useAuthStore((state) => state.tenant);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());

  const canRegisterPatient =
    isOwnerOrAdmin || hasPermission("patient:register");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterGender, setFilterGender] = useState<string>("ALL");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const { data } = useGetPaginatedPatients();
  const createPatientMutation = useCreatePatientMutation();

  const [newPatient, setNewPatient] = useState({
    firstName: "",
    lastName: "",
    otherNames: "",
    email: "",
    phone: "",
    gender: "FEMALE",
    dateOfBirth: "",
    bloodGroup: "O+",
    genotype: "AA",
    address: "",
    primaryLocationId: "",
  });

  const patients = data?.data?.result as PatientRecord[];
  console.log(data);

  const filteredPatients = patients?.filter((p) => {
    const matchesSearch =
      p.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.medicalRecordNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.phone && p.phone.includes(searchQuery));

    const matchesGender =
      filterGender === "ALL" ||
      (p.gender ? p.gender.toUpperCase() === filterGender : false);

    return matchesSearch && matchesGender;
  });

  function handleCreatePatient(e: React.FormEvent) {
    e.preventDefault();
    if (!newPatient.firstName || !newPatient.lastName) {
      toast.error("Please enter first and last name");
      return;
    }

    createPatientMutation.mutate(
      {
        ...newPatient,
        gender: newPatient.gender as "MALE" | "FEMALE" | "OTHER",
      },
      {
        onSuccess: () => {
          setIsRegisterModalOpen(false);
          setNewPatient({
            firstName: "",
            lastName: "",
            otherNames: "",
            email: "",
            phone: "",
            gender: "FEMALE",
            dateOfBirth: "",
            bloodGroup: "O+",
            genotype: "AA",
            address: "",
            primaryLocationId: "",
          });
        },
      },
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300"
            >
              <Users className="size-3.5 mr-1" />
              Patient Records & Registry
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total Enrolled: {patients?.length} Patients
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Master Patient Index (MPI)
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Search patient records, view electronic medical history, and enroll
            new in-facility patients.
          </p>
        </div>

        {canRegisterPatient && (
          <Button
            onClick={() => setIsRegisterModalOpen(true)}
            className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg self-start sm:self-auto"
          >
            <UserPlus className="size-4 mr-2" />
            <span>Enroll New Patient</span>
          </Button>
        )}
      </div>

      {/* Search & Filter Controls */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, MRN (e.g. MRN-2026-0842), or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="h-10 rounded-xl border border-input bg-background/60 px-3 text-xs font-semibold shadow-xs outline-none"
              >
                <option value="ALL">All Genders</option>
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Table */}

      <PatientTable patients={patients} />

      <RegisterPatientDialog
        open={isRegisterModalOpen}
        newPatient={newPatient}
        onChange={(e) => setNewPatient(e)}
        onOpenChange={(value: boolean) => setIsRegisterModalOpen(value)}
      />
    </div>
  );
}
