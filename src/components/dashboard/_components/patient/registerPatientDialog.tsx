import { useState } from "react";
import { ImagePlus, LoaderCircle, UserPlus, X } from "lucide-react";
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
import { uploadImage } from "@/lib/api/upload";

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
  const [isUploadingImage, setIsUploadingImage] = useState(false);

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
    ];

    const missing = required.find(([value]) => !value?.trim());
    return missing ? `Please enter ${missing[1]}` : null;
  }

  async function handleImageUpload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    setIsUploadingImage(true);
    try {
      const { url } = await uploadImage(file);
      set("patientImage", url);
      toast.success("Patient photo uploaded");
    } catch {
      toast.error("Unable to upload patient photo");
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    createPatientMutation.mutate(
      Object.fromEntries(
        Object.entries(newPatient).filter(([, value]) => value !== ""),
      ) as typeof newPatient,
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
      <Card className="w-full max-w-4xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <UserPlus className="size-5 text-sky-500" />
              In-Facility Patient Intake
            </CardTitle>
            <CardDescription className="text-xs">
              Create an official Medical Record Number (MRN) for a new patient.
              Fields marked * are required. All other information is optional
              and can be completed later.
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
              <Label htmlFor="sex" className="text-xs font-semibold">
                Sex
              </Label>
              <Select
                value={newPatient.sex}
                onValueChange={(value) =>
                  set("sex", value as NewPatientForm["sex"])
                }
              >
                <SelectTrigger id="sex" className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Select sex" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="UNKNOWN">Unknown / not disclosed</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="INTERSEX">Intersex</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gender" className="text-xs font-semibold">
                Gender
              </Label>
              <Select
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
                  <SelectItem value="UNKNOWN">Unknown / not disclosed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold">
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
              <Label htmlFor="email" className="text-xs font-semibold">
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
              <Label htmlFor="dob" className="text-xs font-semibold">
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
              <Label htmlFor="bloodGroup" className="text-xs font-semibold">
                Blood Group
              </Label>
              <Select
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
                Genotype
              </Label>
              <Select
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="maritalStatus" className="text-xs font-semibold">Marital Status</Label>
              <Input id="maritalStatus" placeholder="e.g. Single" value={newPatient.maritalStatus} onChange={(e) => set("maritalStatus", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nationality" className="text-xs font-semibold">Nationality</Label>
              <Input id="nationality" placeholder="e.g. Nigerian" value={newPatient.nationality} onChange={(e) => set("nationality", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="language" className="text-xs font-semibold">Preferred Language</Label>
              <Input id="language" placeholder="e.g. English" value={newPatient.language} onChange={(e) => set("language", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="religion" className="text-xs font-semibold">Religion</Label>
              <Input id="religion" placeholder="Optional" value={newPatient.religion} onChange={(e) => set("religion", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="city" className="text-xs font-semibold">City</Label>
              <Input id="city" value={newPatient.city} onChange={(e) => set("city", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stateProvince" className="text-xs font-semibold">State / Province</Label>
              <Input id="stateProvince" value={newPatient.stateProvince} onChange={(e) => set("stateProvince", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="country" className="text-xs font-semibold">Country</Label>
              <Input id="country" value={newPatient.country} onChange={(e) => set("country", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="postalCode" className="text-xs font-semibold">Postal Code</Label>
              <Input id="postalCode" value={newPatient.postalCode} onChange={(e) => set("postalCode", e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patientImage" className="text-xs font-semibold">
                Patient Photo
              </Label>
              <label className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-muted/30 px-2 text-xs font-medium hover:bg-muted/60">
                {isUploadingImage ? (
                  <LoaderCircle className="size-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="size-3.5" />
                )}
                {newPatient.patientImage ? "Replace photo" : "Upload photo"}
                <input
                  id="patientImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={isUploadingImage}
                  onChange={(event) => handleImageUpload(event.target.files?.[0])}
                />
              </label>
              {newPatient.patientImage && (
                <img
                  src={newPatient.patientImage}
                  alt="Selected patient"
                  className="mt-2 size-16 rounded-xl border border-border object-cover"
                />
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="primaryLocationId"
              className="text-xs font-semibold"
            >
              Primary Location
            </Label>
            <Select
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
