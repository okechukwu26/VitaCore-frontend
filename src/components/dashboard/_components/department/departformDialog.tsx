import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Department } from "@/interface/department";
import { useGetAllLocations } from "@/hooks/query/location";
import { Switch } from "@/components/ui/switch";
import { ImagePlus, X } from "lucide-react";
import {
  useCreateDepartment,
  useUpdateDepartment,
} from "@/hooks/mutation/department";

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  department?: Department | null;
  refetch: () => void;
}

/** An image already saved on the department (from the server). */
interface ExistingImage {
  id: string;
  url: string;
}

/** A locally-picked file awaiting upload, with its own preview URL. */
interface NewImage {
  localId: string;
  file: File;
  previewUrl: string;
}

interface FormState {
  name: string;
  description: string;
  locationId: string; // "" means tenant-wide / no location
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  locationId: "",
  isActive: true,
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB per image
const MAX_IMAGES = 6;

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
  refetch,
}: DepartmentFormDialogProps) {
  const isEdit = Boolean(department);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Images already on the department (edit mode) that the user hasn't removed
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  // Ids of existing images the user removed, to tell the server to delete them
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  // Newly picked files not yet uploaded
  const [newImages, setNewImages] = useState<NewImage[]>([]);

  const { data: locations, isLoading: locationsLoading } = useGetAllLocations();
  const createMutation = useCreateDepartment({
    onSuccess: () => {
      refetch();
      onOpenChange(false);
    },
  });
  const updateMutation = useUpdateDepartment({
    onSuccess: () => {
      refetch();
      onOpenChange(false);
    },
  });
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const totalImageCount = existingImages.length + newImages.length;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(
      department
        ? {
            name: department.name,
            description: department.description ?? "",
            locationId: department.locationId ?? "",
            isActive: department.isActive,
          }
        : EMPTY_FORM,
    );
    setExistingImages(department?.departmentImages ?? []);
    setRemovedImageIds([]);
    setNewImages([]);
  }, [open, department]);

  // Revoke local object URLs on unmount / when replaced, so they don't leak
  useEffect(() => {
    return () => {
      newImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_IMAGES - totalImageCount;
    if (remainingSlots <= 0) {
      setError(`You can attach up to ${MAX_IMAGES} images.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const accepted: NewImage[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!file.type.startsWith("image/")) {
        setError("Please select image files only.");
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setError(`"${file.name}" is larger than 5MB.`);
        continue;
      }
      accepted.push({
        localId: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) setError(null);
    setNewImages((prev) => [...prev, ...accepted]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeExistingImage = (id: string) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== id));
    setRemovedImageIds((prev) => [...prev, id]);
  };

  const removeNewImage = (localId: string) => {
    setNewImages((prev) => {
      const target = prev.find((img) => img.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.localId !== localId);
    });
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setError("Department name is required.");
      return;
    }
    if (!form.locationId) {
      setError("location is required");
      return;
    }
    setError(null);

    const formData = new FormData();
    formData.append("name", form.name.trim());
    if (form.description.trim()) {
      formData.append("description", form.description.trim());
    }
    formData.append("locationId", form.locationId);
    formData.append("isActive", String(form.isActive));

    // Multiple files under the same field name — Multer/Express reads this
    // as req.files when the route uses upload.array("images")
    newImages.forEach((img) => formData.append("images", img.file));

    if (isEdit) {
      removedImageIds.forEach((id) => formData.append("removedImageIds", id));
    }

    if (isEdit && department) {
      updateMutation.mutate({ id: department.id, input: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Department" : "Add Department"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this department's details."
              : "Create a new clinical or administrative department."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Department Images</Label>
              <span className="text-xs text-muted-foreground">
                {totalImageCount}/{MAX_IMAGES}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {existingImages.map((img) => (
                <div key={img.id} className="relative size-16 shrink-0">
                  <img
                    src={img.url}
                    alt=""
                    className="size-full rounded-lg object-cover border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(img.id)}
                    className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-background border border-border shadow-sm hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}

              {newImages.map((img) => (
                <div key={img.localId} className="relative size-16 shrink-0">
                  <img
                    src={img.previewUrl}
                    alt=""
                    className="size-full rounded-lg object-cover border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(img.localId)}
                    className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-background border border-border shadow-sm hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}

              {totalImageCount < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 hover:bg-muted/60 transition-colors"
                >
                  <ImagePlus className="size-5 text-muted-foreground" />
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImagesChange}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-name">Name</Label>
            <Input
              id="dept-name"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Emergency & Triage"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-location">Location</Label>
            <Select
              value={form.locationId || "none"}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  locationId: value === "none" ? "" : value,
                }))
              }
              disabled={locationsLoading}
            >
              <SelectTrigger id="dept-location">
                <SelectValue placeholder="Select a location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  No specific location (tenant-wide)
                </SelectItem>
                {locations?.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <div className="space-y-0.5">
              <Label htmlFor="isActive" className="text-sm font-normal">
                IsActive
              </Label>
              <p className="text-xs text-muted-foreground">
                Turn off if this department isn't active yet or is temporarily
                closed.
              </p>
            </div>
            <Switch
              id="isActive"
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-description">Description</Label>
            <Textarea
              id="dept-description"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Short description of this department's function"
              rows={3}
            />
          </div>
          {error && (
            <p className="text-xs text-destructive dark:text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting || !form.locationId}
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Create Department"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
