import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown, ImagePlus, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Location, LocationImage, LocationType } from "@/interface/location";
import {
  useCitiesByState,
  useCountries,
  useStatesByCountry,
} from "@/hooks/query/geography-query";
import {
  useCreateLocation,
  useDeleteLocationImages,
  useUpdateLocation,
} from "@/hooks/mutation/location";

interface LocationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pass a Location to edit it; omit/null to create a new one. */
  location?: Location | null;
}

const LOCATION_TYPE_OPTIONS: { value: LocationType; label: string }[] = [
  { value: "HEADQUARTERS", label: "Headquarters" },
  { value: "REGIONAL_OFFICE", label: "Regional Office" },
  { value: "HOSPITAL", label: "Hospital" },
  { value: "CLINIC", label: "Clinic" },
  { value: "SPECIALIST_CENTER", label: "Specialist Center" },
  { value: "DIAGNOSTIC_CENTER", label: "Diagnostic Center" },
  { value: "LABORATORY", label: "Laboratory" },
  { value: "PHARMACY", label: "Pharmacy" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "ADMIN_OFFICE", label: "Admin Office" },
  { value: "OTHER", label: "Other" },
];

const MAX_IMAGES = 5;

interface PendingImage {
  file: File;
  previewUrl: string;
}

interface FormState {
  name: string;
  type: LocationType | "";
  isOperational: boolean;
  addressLine1: string;
  addressLine2: string;
  postalCode: string;
  phone: string;
  email: string;
  countryId: string;
  stateId: string;
  cityId: string;
  cityName: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  type: "",
  isOperational: true,
  addressLine1: "",
  addressLine2: "",
  postalCode: "",
  phone: "",
  email: "",
  countryId: "",
  stateId: "",
  cityId: "",
  cityName: "",
};

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {children}
    </h4>
  );
}

export function LocationFormDialog({
  open,
  onOpenChange,
  location,
}: LocationFormDialogProps) {
  const isEdit = Boolean(location);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [cityPopoverOpen, setCityPopoverOpen] = useState(false);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [existingImages, setExistingImages] = useState<LocationImage[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: countries, isLoading: countriesLoading } = useCountries();
  const {
    data: states,
    isLoading: statesLoading,
    refetch: stateRefetch,
  } = useStatesByCountry(form.countryId || undefined);
  const {
    data: cities,
    isLoading: citiesLoading,
    refetch: cityRefetch,
  } = useCitiesByState(form.stateId || undefined);

  const createMutation = useCreateLocation({
    onSuccess: () => onOpenChange(false),
  });
  const updateMutation = useUpdateLocation({
    onSuccess: () => {
      cityRefetch();
      stateRefetch();

      onOpenChange(false);
    },
  });
  const deleteImageMutation = useDeleteLocationImages();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setPendingImages([]);
    setPrimaryIndex(0);
    setExistingImages(location?.locationImages ?? []);
    setForm(
      location
        ? {
            name: location.name,
            type: location.type,
            isOperational: location.isOperational,
            addressLine1: location.addressLine1 ?? "",
            addressLine2: location.addressLine2 ?? "",
            postalCode: location.postalCode ?? "",
            phone: location.phone ?? "",
            email: location.email ?? "",
            countryId: location.country.id,
            stateId: location.state?.id ?? "",
            cityId: location.city?.id ?? "",
            cityName: "",
          }
        : EMPTY_FORM,
    );
  }, [open, location]);

  useEffect(() => {
    return () => {
      pendingImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [pendingImages]);

  const handleChange =
    (
      field:
        | "name"
        | "addressLine1"
        | "addressLine2"
        | "postalCode"
        | "phone"
        | "email",
    ) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleCountryChange = (countryId: string) => {
    setForm((prev) => ({
      ...prev,
      countryId,
      stateId: "",
      cityId: "",
      cityName: "",
    }));
  };

  const handleStateChange = (stateId: string) => {
    setForm((prev) => ({ ...prev, stateId, cityId: "", cityName: "" }));
  };

  const selectedCityLabel = useMemo(() => {
    if (form.cityId) {
      return cities?.find((c) => c.id === form.cityId)?.name ?? "";
    }
    return form.cityName;
  }, [form.cityId, form.cityName, cities]);

  const totalImageCount = existingImages.length + pendingImages.length;

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/"),
    );
    const room = MAX_IMAGES - totalImageCount;

    if (incoming.length > room) {
      setError(`You can only attach up to ${MAX_IMAGES} photos.`);
    }

    const accepted = incoming.slice(0, Math.max(room, 0));
    const newImages = accepted.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingImages((prev) => [...prev, ...newImages]);
  };

  const removePendingImage = (index: number) => {
    setPendingImages((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
    if (primaryIndex === index) setPrimaryIndex(0);
    else if (primaryIndex > index) setPrimaryIndex((p) => p - 1);
  };

  const removeExistingImage = (image: LocationImage) => {
    if (!location) return;
    setExistingImages((prev) => prev.filter((img) => img.id !== image.id));
    deleteImageMutation.mutate(
      { locationId: location.id, imageId: image.id },
      {
        onError: () => {
          // Put it back if the backend delete failed.
          setExistingImages((prev) => [...prev, image]);
          setError("Couldn't remove that photo. Try again.");
        },
      },
    );
  };

  const buildFormData = (): FormData => {
    const fd = new FormData();

    fd.append("name", form.name.trim());
    fd.append("type", form.type);
    fd.append("isOperational", String(form.isOperational));
    fd.append("countryId", form.countryId);

    if (form.stateId) fd.append("stateId", form.stateId);
    if (form.cityId) fd.append("cityId", form.cityId);
    if (!form.cityId && form.cityName.trim())
      fd.append("cityName", form.cityName.trim());

    if (form.addressLine1.trim())
      fd.append("addressLine1", form.addressLine1.trim());
    if (form.addressLine2.trim())
      fd.append("addressLine2", form.addressLine2.trim());
    if (form.postalCode.trim()) fd.append("postalCode", form.postalCode.trim());
    if (form.phone.trim()) fd.append("phone", form.phone.trim());
    if (form.email.trim()) fd.append("email", form.email.trim());

    // Primary only matters among *new* uploads when there are no existing
    // images left to hold that role — the backend keeps whichever existing
    // image is already primary otherwise.
    const orderedFiles = pendingImages.length
      ? [
          pendingImages[primaryIndex].file,
          ...pendingImages
            .filter((_, i) => i !== primaryIndex)
            .map((p) => p.file),
        ]
      : [];

    orderedFiles.forEach((file) => fd.append("images", file));

    return fd;
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setError("Location name is required.");
      return;
    }
    if (!form.type) {
      setError("Location type is required.");
      return;
    }
    if (!form.countryId) {
      setError("Country is required.");
      return;
    }
    if (totalImageCount > MAX_IMAGES) {
      setError(`You can only attach up to ${MAX_IMAGES} photos.`);
      return;
    }
    setError(null);

    const formData = buildFormData();

    if (isEdit && location) {
      updateMutation.mutate({ id: location.id, input: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Location" : "Add Location"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this facility location's details."
              : "Register a new facility location for this tenant."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[70vh] space-y-6 overflow-y-auto py-2 pr-1">
          <div className="space-y-4">
            <SectionHeading>Basic information</SectionHeading>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="loc-name">Name</Label>
                <Input
                  id="loc-name"
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="Main Campus"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="loc-type">Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      type: value as LocationType,
                    }))
                  }
                >
                  <SelectTrigger id="loc-type">
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATION_TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border px-4 py-3">
              <div className="space-y-0.5">
                <Label
                  htmlFor="loc-operational"
                  className="text-sm font-normal"
                >
                  Operational
                </Label>
                <p className="text-xs text-muted-foreground">
                  Turn off if this location isn't active yet or is temporarily
                  closed.
                </p>
              </div>
              <Switch
                id="loc-operational"
                checked={form.isOperational}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isOperational: checked }))
                }
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <SectionHeading>Address</SectionHeading>
            <div className="space-y-1.5">
              <Label htmlFor="loc-address1">Address line 1</Label>
              <Input
                id="loc-address1"
                value={form.addressLine1}
                onChange={handleChange("addressLine1")}
                placeholder="12 Adeola Odeku St"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="loc-address2">Address line 2</Label>
                <Input
                  id="loc-address2"
                  value={form.addressLine2}
                  onChange={handleChange("addressLine2")}
                  placeholder="Suite, floor, etc."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="loc-postal">Postal code</Label>
                <Input
                  id="loc-postal"
                  value={form.postalCode}
                  onChange={handleChange("postalCode")}
                  placeholder="100001"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="loc-country">Country</Label>
                <Select
                  value={form.countryId}
                  onValueChange={handleCountryChange}
                >
                  <SelectTrigger id="loc-country">
                    <SelectValue
                      placeholder={countriesLoading ? "Loading..." : "Select"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {countries?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="loc-state">State</Label>
                <Select
                  value={form.stateId}
                  onValueChange={handleStateChange}
                  disabled={!form.countryId}
                >
                  <SelectTrigger id="loc-state">
                    <SelectValue
                      placeholder={
                        !form.countryId
                          ? "—"
                          : statesLoading
                            ? "Loading..."
                            : "Select"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {states?.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="loc-city">City</Label>
                <Popover
                  open={cityPopoverOpen}
                  onOpenChange={setCityPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      id="loc-city"
                      variant="outline"
                      role="combobox"
                      disabled={!form.stateId}
                      className="w-full justify-between font-normal"
                    >
                      <span className="truncate">
                        {!form.stateId ? "—" : selectedCityLabel || "Select"}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <CommandInput
                        placeholder="Search or type new..."
                        value={form.cityId ? "" : form.cityName}
                        onValueChange={(value) =>
                          setForm((prev) => ({
                            ...prev,
                            cityId: "",
                            cityName: value,
                          }))
                        }
                      />
                      <CommandList>
                        <CommandEmpty>
                          {form.cityName.trim() ? (
                            <button
                              type="button"
                              className="w-full px-2 py-1.5 text-left text-sm hover:bg-accent"
                              onClick={() => setCityPopoverOpen(false)}
                            >
                              Use "{form.cityName.trim()}" as new city
                            </button>
                          ) : citiesLoading ? (
                            "Loading..."
                          ) : (
                            "No cities found."
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {cities?.map((city) => (
                            <CommandItem
                              key={city.id}
                              value={city.name}
                              onSelect={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  cityId: city.id,
                                  cityName: "",
                                }));
                                setCityPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  form.cityId === city.id
                                    ? "opacity-100"
                                    : "opacity-0",
                                )}
                              />
                              {city.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <SectionHeading>Contact</SectionHeading>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="loc-phone">Phone</Label>
                <Input
                  id="loc-phone"
                  value={form.phone}
                  onChange={handleChange("phone")}
                  placeholder="+234 800 000 0000"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="loc-email">Email</Label>
                <Input
                  id="loc-email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="location@org.com"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <SectionHeading>Photos</SectionHeading>
              <span className="text-xs text-muted-foreground">
                {totalImageCount}/{MAX_IMAGES}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = "";
              }}
            />

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {existingImages.map((image) => (
                <div
                  key={image.id}
                  className="relative aspect-square overflow-hidden rounded-lg border"
                >
                  <img
                    src={image.url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image)}
                    aria-label="Remove photo"
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {image.isPrimary && (
                    <span className="absolute bottom-1 left-1 flex items-center gap-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-medium text-amber-950">
                      <Star className="h-2.5 w-2.5" fill="currentColor" />
                      Primary
                    </span>
                  )}
                </div>
              ))}

              {pendingImages.map((img, index) => (
                <div
                  key={img.previewUrl}
                  className="relative aspect-square overflow-hidden rounded-lg border"
                >
                  <img
                    src={img.previewUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePendingImage(index)}
                    aria-label="Remove photo"
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {existingImages.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setPrimaryIndex(index)}
                      className={cn(
                        "absolute bottom-1 left-1 flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                        primaryIndex === index
                          ? "bg-amber-400 text-amber-950"
                          : "bg-black/50 text-white",
                      )}
                    >
                      <Star
                        className="h-2.5 w-2.5"
                        fill={primaryIndex === index ? "currentColor" : "none"}
                      />
                      {primaryIndex === index ? "Primary" : "Set primary"}
                    </button>
                  )}
                </div>
              ))}

              {totalImageCount < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                >
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[11px]">Add photo</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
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
          <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Create Location"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
