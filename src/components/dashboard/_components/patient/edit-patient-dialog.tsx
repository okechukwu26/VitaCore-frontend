"use client";

import { useEffect, useState } from "react";
import { Edit3, ImagePlus, LoaderCircle } from "lucide-react";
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
import { useGetAllLocations } from "@/hooks";
import { useUpdatePatientMutation } from "@/hooks/mutation/patient";
import type { PatientRecord } from "@/lib/api/patient";
import { BLOOD_GROUPS, GENOTYPES } from "./types";
import { uploadImage } from "@/lib/api/upload";

interface EditPatientDialogProps {
  patient: PatientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditPatientDialog({
  patient,
  open,
  onOpenChange,
}: EditPatientDialogProps) {
  const { data: locations } = useGetAllLocations();
  const updateMutation = useUpdatePatientMutation(patient?.id ?? "");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    otherNames: "",
    sex: "UNKNOWN",
    email: "",
    phone: "",
    gender: "FEMALE",
    dateOfBirth: "",
    bloodGroup: "O+",
    genotype: "AA",
    maritalStatus: "SINGLE",
    address: "",
    city: "",
    stateProvince: "",
    country: "",
    postalCode: "",
    nationality: "",
    language: "",
    religion: "",
    patientImage: "",
    primaryLocationId: "",
  });

  useEffect(() => {
    if (patient) {
      setForm({
        firstName: patient.firstName || "",
        lastName: patient.lastName || "",
        otherNames: patient.otherNames || "",
        sex: patient.sex || "UNKNOWN",
        email: patient.email || "",
        phone: patient.phone || "",
        gender: (patient.gender || "FEMALE") as string,
        dateOfBirth: patient.dateOfBirth
          ? patient.dateOfBirth.split("T")[0]
          : "",
        bloodGroup: patient.bloodGroup || "O+",
        genotype: patient.genotype || "AA",
        maritalStatus: patient.maritalStatus || "SINGLE",
        address: patient.address || "",
        city: patient.city || "",
        stateProvince: patient.stateProvince || "",
        country: patient.country || "",
        postalCode: patient.postalCode || "",
        nationality: patient.nationality || "",
        language: patient.language || "",
        religion: patient.religion || "",
        patientImage: patient.patientImage || "",
        primaryLocationId: patient.primaryLocation?.id || "",
      });
    }
  }, [patient]);

  if (!patient) return null;

  async function handleImageUpload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error("Select an image no larger than 5MB");
      return;
    }
    setIsUploadingImage(true);
    try {
      const data = await uploadImage(file);

      setForm((current) => ({ ...current, patientImage: data.url }));
      toast.success("Patient photo uploaded");
    } catch {
      toast.error("Unable to upload patient photo");
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName || !form.lastName) {
      toast.error("Please enter first and last name");
      return;
    }

    updateMutation.mutate(
      Object.fromEntries(
        Object.entries(form).filter(([, value]) => value !== ""),
      ),
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[96vw] !max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Edit3 className="size-5 text-sky-500" />
            Update Patient Details
          </DialogTitle>
          <DialogDescription className="text-xs">
            Edit demographic and clinical attributes for{" "}
            {patient.medicalRecordNo}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">First Name *</Label>
              <Input
                required
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Last Name *</Label>
              <Input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Other Names</Label>
              <Input
                value={form.otherNames}
                onChange={(e) =>
                  setForm({ ...form, otherNames: e.target.value })
                }
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Sex</Label>
              <Select
                value={form.sex}
                onValueChange={(sex) => setForm({ ...form, sex })}
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Sex" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="UNKNOWN">
                    Unknown / not disclosed
                  </SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="INTERSEX">Intersex</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Gender *</Label>
              <Select
                value={form.gender}
                onValueChange={(val) => setForm({ ...form, gender: val })}
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                  <SelectItem value="UNKNOWN">
                    Unknown / not disclosed
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Phone Number</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Email Address</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Date of Birth</Label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) =>
                  setForm({ ...form, dateOfBirth: e.target.value })
                }
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Blood Group</Label>
              <Select
                value={form.bloodGroup}
                onValueChange={(val) => setForm({ ...form, bloodGroup: val })}
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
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
              <Label className="text-xs font-semibold">Genotype</Label>
              <Select
                value={form.genotype}
                onValueChange={(val) => setForm({ ...form, genotype: val })}
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Marital Status</Label>
              <Select
                value={form.maritalStatus}
                onValueChange={(val) =>
                  setForm({ ...form, maritalStatus: val })
                }
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Marital Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="SINGLE">Single</SelectItem>
                  <SelectItem value="MARRIED">Married</SelectItem>
                  <SelectItem value="DIVORCED">Divorced</SelectItem>
                  <SelectItem value="WIDOWED">Widowed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Facility Location</Label>
              <Select
                value={form.primaryLocationId}
                onValueChange={(val) =>
                  setForm({ ...form, primaryLocationId: val })
                }
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {locations?.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Address</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-9 rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(
              [
                ["city", "City"],
                ["stateProvince", "State / Province"],
                ["country", "Country"],
                ["postalCode", "Postal Code"],
                ["nationality", "Nationality"],
                ["language", "Preferred Language"],
                ["religion", "Religion"],
              ] as const
            ).map(([field, label]) => (
              <div className="space-y-1.5" key={field}>
                <Label className="text-xs font-semibold">{label}</Label>
                <Input
                  value={form[field]}
                  onChange={(event) =>
                    setForm({ ...form, [field]: event.target.value })
                  }
                  className="h-9 rounded-xl text-xs"
                />
              </div>
            ))}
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
                {form.patientImage ? "Replace photo" : "Upload photo"}
                <input
                  id="patientImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={isUploadingImage}
                  onChange={(event) =>
                    handleImageUpload(event.target.files?.[0])
                  }
                />
              </label>
              {form.patientImage && (
                <img
                  src={form.patientImage}
                  alt="Patient photo preview"
                  className="mt-2 size-16 rounded-xl border border-border object-cover"
                />
              )}
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-border/60">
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
              disabled={updateMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
