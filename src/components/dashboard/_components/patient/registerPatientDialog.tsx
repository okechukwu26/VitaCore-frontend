import { useEffect } from "react";
import { UserPlus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreatePatientMutation } from "@/hooks/mutation/patient";
import { useGetAllLocations } from "@/hooks";

import {
  BLOOD_GROUPS,
  GENOTYPES,
  initialNewPatientForm,
  type NewPatientForm,
} from "./types";

interface RegisterPatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newPatient: NewPatientForm;
  onChange: (patient: NewPatientForm) => void;
}

export function RegisterPatientDialog({
  open,
  onOpenChange,
  newPatient,
  onChange,
}: RegisterPatientDialogProps) {
  const createPatientMutation = useCreatePatientMutation();
  const { data: locations } = useGetAllLocations();

  useEffect(() => {
    if (!newPatient.primaryLocationId && locations?.length) {
      set("primaryLocationId", locations[0].id);
    }
  }, [locations]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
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
          onOpenChange(false);
          onChange(initialNewPatientForm);
        },
      },
    );
  }

  function set<K extends keyof NewPatientForm>(
    key: K,
    value: NewPatientForm[K],
  ) {
    onChange({ ...newPatient, [key]: value });
  }

  return (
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
            onClick={() => onOpenChange(false)}
            className="rounded-full size-8"
          >
            <X className="size-4" />
          </Button>
        </CardHeader>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName" className="text-xs">
                First Name *
              </Label>
              <Input
                id="firstName"
                required
                placeholder="e.g. Chinedu"
                value={newPatient.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName" className="text-xs">
                Last Name *
              </Label>
              <Input
                id="lastName"
                required
                placeholder="e.g. Okeke"
                value={newPatient.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="otherNames" className="text-xs">
                Other Names
              </Label>
              <Input
                id="otherNames"
                placeholder="Middle name / alias"
                value={newPatient.otherNames}
                onChange={(e) => set("otherNames", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gender" className="text-xs">
                Gender *
              </Label>
              <select
                id="gender"
                value={newPatient.gender}
                onChange={(e) =>
                  set("gender", e.target.value as NewPatientForm["gender"])
                }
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
              <Label htmlFor="phone" className="text-xs">
                Phone Number
              </Label>
              <Input
                id="phone"
                placeholder="e.g. +234 801 234 5678"
                value={newPatient.phone}
                onChange={(e) => set("phone", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="patient@example.com"
                value={newPatient.email}
                onChange={(e) => set("email", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="dob" className="text-xs">
                Date of Birth
              </Label>
              <Input
                id="dob"
                type="date"
                value={newPatient.dateOfBirth}
                onChange={(e) => set("dateOfBirth", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bloodGroup" className="text-xs">
                Blood Group
              </Label>
              <select
                id="bloodGroup"
                value={newPatient.bloodGroup}
                onChange={(e) => set("bloodGroup", e.target.value)}
                className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="genotype" className="text-xs">
                Genotype
              </Label>
              <select
                id="genotype"
                value={newPatient.genotype}
                onChange={(e) => set("genotype", e.target.value)}
                className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
              >
                {GENOTYPES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address" className="text-xs">
              Residential Address
            </Label>
            <Input
              id="address"
              placeholder="Street, City, State"
              value={newPatient.address}
              onChange={(e) => set("address", e.target.value)}
              className="h-9 rounded-xl text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="primaryLocationId" className="text-xs">
              Location
            </Label>
            <select
              id="primaryLocationId"
              required
              value={newPatient.primaryLocationId}
              onChange={(e) => set("primaryLocationId", e.target.value)}
              className="w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none"
            >
              <option value="" disabled>
                Select a location
              </option>
              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60">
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
              type="submit"
              size="sm"
              disabled={createPatientMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
            >
              {createPatientMutation.isPending
                ? "Generating MRN..."
                : "Enroll Patient"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
