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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

  // Pre-select the first location whenever the dialog opens with none selected
  // (also covers the reset-after-submit case).
  useEffect(() => {
    if (open && !newPatient.primaryLocationId && locations?.length) {
      set("primaryLocationId", locations[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, locations, newPatient.primaryLocationId]);

  if (!open) return null;

  function set<K extends keyof NewPatientForm>(
    key: K,
    value: NewPatientForm[K],
  ) {
    onChange({ ...newPatient, [key]: value });
  }

  function validate(): string | null {
    const required: [string | undefined, string][] = [
      [newPatient.firstName, "first name"],
      [newPatient.lastName, "last name"],
      [newPatient.otherNames, "other names"],
      [newPatient.gender, "gender"],
      [newPatient.phone, "phone number"],
      [newPatient.email, "email address"],
      [newPatient.dateOfBirth, "date of birth"],
      [newPatient.bloodGroup, "blood group"],
      [newPatient.genotype, "genotype"],
      [newPatient.address, "residential address"],
      [newPatient.primaryLocationId, "location"],
    ];

    const missing = required.find(([value]) => !value?.trim());
    return missing ? `Please enter ${missing[1]}` : null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const error = validate();
    if (error) {
      toast.error(error);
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
              All fields are required.
            </CardDescription>
          </div>
          <Button
            type="button"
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
              <Label htmlFor="firstName" className="text-xs font-semibold">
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
              <Label htmlFor="lastName" className="text-xs font-semibold">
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
              <Label htmlFor="otherNames" className="text-xs font-semibold">
                Other Names *
              </Label>
              <Input
                id="otherNames"
                required
                placeholder="Middle name / alias"
                value={newPatient.otherNames}
                onChange={(e) => set("otherNames", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gender" className="text-xs font-semibold">
                Gender *
              </Label>
              <Select
                required
                value={newPatient.gender}
                onValueChange={(val) =>
                  set("gender", val as NewPatientForm["gender"])
                }
              >
                <SelectTrigger id="gender" className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold">
                Phone Number *
              </Label>
              <Input
                id="phone"
                required
                placeholder="e.g. +234 801 234 5678"
                value={newPatient.phone}
                onChange={(e) => set("phone", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold">
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="patient@example.com"
                value={newPatient.email}
                onChange={(e) => set("email", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="dob" className="text-xs font-semibold">
                Date of Birth *
              </Label>
              <Input
                id="dob"
                type="date"
                required
                value={newPatient.dateOfBirth}
                onChange={(e) => set("dateOfBirth", e.target.value)}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bloodGroup" className="text-xs font-semibold">
                Blood Group *
              </Label>
              <Select
                required
                value={newPatient.bloodGroup}
                onValueChange={(val) => set("bloodGroup", val)}
              >
                <SelectTrigger
                  id="bloodGroup"
                  className="h-9 rounded-xl text-xs"
                >
                  <SelectValue placeholder="Blood Group" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {BLOOD_GROUPS.map((bg) => (
                    <SelectItem key={bg} value={bg}>
                      {bg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="genotype" className="text-xs font-semibold">
                Genotype *
              </Label>
              <Select
                required
                value={newPatient.genotype}
                onValueChange={(val) => set("genotype", val)}
              >
                <SelectTrigger id="genotype" className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Genotype" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {GENOTYPES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address" className="text-xs font-semibold">
              Residential Address *
            </Label>
            <Input
              id="address"
              required
              placeholder="Street, City, State"
              value={newPatient.address}
              onChange={(e) => set("address", e.target.value)}
              className="h-9 rounded-xl text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="primaryLocationId"
              className="text-xs font-semibold"
            >
              Location *
            </Label>
            <Select
              required
              value={newPatient.primaryLocationId}
              onValueChange={(val) => set("primaryLocationId", val)}
            >
              <SelectTrigger
                id="primaryLocationId"
                className="h-9 rounded-xl text-xs"
              >
                <SelectValue placeholder="Select a location" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {locations?.map((location) => (
                  <SelectItem key={location.id} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
