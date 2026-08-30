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
import { usePatientsQuery } from "@/hooks/query/patient";
import { useCreatePatientMutation } from "@/hooks/mutation/patient";

export function PatientRecordsView() {
  const tenant = useAuthStore((state) => state.tenant);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());

  const canRegisterPatient = isOwnerOrAdmin || hasPermission("patient:register");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterGender, setFilterGender] = useState<string>("ALL");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const { data: patients = [] } = usePatientsQuery();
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
  });

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      p.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.medicalRecordNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.phone && p.phone.includes(searchQuery));

    const matchesGender =
      filterGender === "ALL" || (p.gender ? p.gender.toUpperCase() === filterGender : false);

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
          });
        },
      }
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">
              <Users className="size-3.5 mr-1" />
              Patient Records & Registry
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total Enrolled: {patients.length} Patients
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Master Patient Index (MPI)
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Search patient records, view electronic medical history, and enroll new in-facility patients.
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
      <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center justify-between">
            <span>Enrolled Patients</span>
            <Badge variant="secondary" className="text-xs">
              {filteredPatients.length} Results
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Directly access clinical records, triage vitals, and consultation histories.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 text-muted-foreground uppercase font-bold text-[10px] tracking-wider border-y border-border/60">
                <tr>
                  <th className="px-6 py-3">Patient Name & MRN</th>
                  <th className="px-4 py-3">Demographics</th>
                  <th className="px-4 py-3">Blood Group / Genotype</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <Users className="size-8 mx-auto mb-2 opacity-40" />
                      <p className="font-semibold text-sm">No patients found</p>
                      <p className="text-xs">Try adjusting your search criteria or register a new patient.</p>
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-foreground text-sm">
                          {p.firstName} {p.lastName} {p.otherNames ? `(${p.otherNames})` : ""}
                        </div>
                        <div className="font-mono text-[11px] text-sky-600 dark:text-sky-400 font-semibold">
                          {p.medicalRecordNo}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {p.gender} • {p.dateOfBirth ? p.dateOfBirth : "DOB not set"}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[10px]">
                            {p.bloodGroup || "O+"}
                          </Badge>
                          <Badge variant="outline" className="border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300 text-[10px]">
                            {p.genotype || "AA"}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-muted-foreground">
                          {p.phone && <p className="flex items-center gap-1"><Phone className="size-3 text-muted-foreground" /> {p.phone}</p>}
                          {p.email && <p className="flex items-center gap-1"><Mail className="size-3 text-muted-foreground" /> {p.email}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px]">
                          {p.status || "ACTIVE"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10"
                          onClick={() => toast.info(`Viewing EHR record for ${p.firstName} ${p.lastName}`)}
                        >
                          View EHR
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* In-Facility Patient Enrollment Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <UserPlus className="size-5 text-sky-500" />
                  In-Facility Patient Intake
                </CardTitle>
                <CardDescription className="text-xs">
                  Create an official Medical Record Number (MRN) for a new patient.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsRegisterModalOpen(false)}
                className="rounded-full size-8"
              >
                <X className="size-4" />
              </Button>
            </CardHeader>

            <form onSubmit={handleCreatePatient} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName" className="text-xs">First Name *</Label>
                  <Input
                    id="firstName"
                    required
                    placeholder="e.g. Chinedu"
                    value={newPatient.firstName}
                    onChange={(e) => setNewPatient({ ...newPatient, firstName: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName" className="text-xs">Last Name *</Label>
                  <Input
                    id="lastName"
                    required
                    placeholder="e.g. Okeke"
                    value={newPatient.lastName}
                    onChange={(e) => setNewPatient({ ...newPatient, lastName: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="otherNames" className="text-xs">Other Names</Label>
                  <Input
                    id="otherNames"
                    placeholder="Middle name / alias"
                    value={newPatient.otherNames}
                    onChange={(e) => setNewPatient({ ...newPatient, otherNames: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gender" className="text-xs">Gender *</Label>
                  <select
                    id="gender"
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                    className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
                  >
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="e.g. +234 801 234 5678"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="patient@example.com"
                    value={newPatient.email}
                    onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="dob" className="text-xs">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={newPatient.dateOfBirth}
                    onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bloodGroup" className="text-xs">Blood Group</Label>
                  <select
                    id="bloodGroup"
                    value={newPatient.bloodGroup}
                    onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
                    className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="genotype" className="text-xs">Genotype</Label>
                  <select
                    id="genotype"
                    value={newPatient.genotype}
                    onChange={(e) => setNewPatient({ ...newPatient, genotype: e.target.value })}
                    className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
                  >
                    <option value="AA">AA</option>
                    <option value="AS">AS</option>
                    <option value="SS">SS</option>
                    <option value="AC">AC</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs">Residential Address</Label>
                <Input
                  id="address"
                  placeholder="Street, City, State"
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={createPatientMutation.isPending}
                  className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
                >
                  {createPatientMutation.isPending ? "Generating MRN..." : "Enroll Patient"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
