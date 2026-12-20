"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { updateProfileImage } from "@/lib/api/auth";
import { uploadImage } from "@/lib/api/upload";
import { getSafeHttpUrl } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.trim()[0] ?? "";
  const last = lastName?.trim()[0] ?? "";
  return `${first}${last}`.toUpperCase() || "U";
}

interface UserAvatarProps {
  src?: string | null;
  alt: string;
  initials: string;
  className?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  src,
  alt,
  initials,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const safeUrl = getSafeHttpUrl(src);

  return (
    <Avatar className={cn("size-9 shrink-0", className)}>
      {safeUrl ? <AvatarImage src={safeUrl} alt={alt} /> : null}
      <AvatarFallback
        className={cn(
          "bg-accent text-xs font-semibold text-primary",
          fallbackClassName,
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

interface ProfileAvatarUploadProps {
  variant?: "header" | "profile";
  className?: string;
}

export function ProfileAvatarUpload({
  variant = "header",
  className,
}: ProfileAvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const user = useAuthStore((s) => s.user);
  const updateUserProfileImage = useAuthStore((s) => s.updateUserProfileImage);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Staff Member";
  const initials = getInitials(user?.firstName, user?.lastName);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error("Please select a JPEG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Profile image must be 5 MB or smaller.");
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadImage(file);
      const updated = await updateProfileImage(uploaded.url);
      updateUserProfileImage(updated.profileUrl ?? uploaded.url);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["staff"] }),
        queryClient.invalidateQueries({ queryKey: ["my-staff-profile"] }),
      ]);
      toast.success("Profile picture updated");
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      toast.error(
        apiErr?.response?.data?.message ??
          apiErr?.message ??
          "Failed to update profile picture",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload profile picture"
      />

      {variant === "header" ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          title="Change profile picture"
          aria-label="Change profile picture"
          className="group relative flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          <UserAvatar
            src={user?.profileUrl}
            alt={displayName}
            initials={initials}
            className="size-8 sm:size-9 cursor-pointer transition-opacity group-hover:opacity-85"
          />
          <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border border-border bg-card text-muted-foreground group-hover:text-primary">
            {isUploading ? (
              <Loader2 className="size-2.5 animate-spin" />
            ) : (
              <Camera className="size-2.5" />
            )}
          </span>
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar
            src={user?.profileUrl}
            alt={displayName}
            initials={initials}
            className="size-16 text-base"
            fallbackClassName="text-base"
          />
          <div className="space-y-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5"
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Camera className="size-3.5" />
                  Change photo
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP, or GIF up to 5 MB.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
