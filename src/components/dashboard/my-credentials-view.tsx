"use client";

import { useState } from "react";
import {
  Award,
  Building2,
  Calendar,
  MapPin,
  Plus,
  Star,
  Upload,
  UserCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMyStaffProfileQuery } from "@/hooks/query/operations";
import { useMyStaffAssignments } from "@/hooks/query/staff-assignment";
import { useMyCredentials } from "@/hooks/query/staff-credential";
import { useAuthStore } from "@/stores/auth-store";
import { ProfileAvatarUpload } from "./_components/profile-avatar-upload";
import {
  CredentialList,
  CredentialUploadForm,
} from "./_components/staff/credentialsPanel";
import { MfaSecurityCard } from "./_components/compliance/MfaSecurityCard";
import {
  EMPLOYMENT_TYPES,
  formatDate,
  staffDepartment,
  staffFullName,
  staffLocation,
} from "./_components/staff/types";

export function MyCredentialsView() {
  const user = useAuthStore((s) => s.user);
  const member = useAuthStore((s) => s.member);
  const [showUpload, setShowUpload] = useState(false);

  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useMyStaffProfileQuery();
  const { data: assignmentsRes, isLoading: assignmentsLoading } =
    useMyStaffAssignments();
  const {
    data: credentialsRes,
    isLoading: credentialsLoading,
    refetch: refetchCredentials,
  } = useMyCredentials();

  const assignments = assignmentsRes?.data ?? [];
  const credentials = credentialsRes?.data ?? [];

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <div className="border-b border-border pb-5">
          <h1 className="text-2xl font-semibold text-foreground">
            My profile & credentials
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Loading your staff profile...
          </p>
        </div>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="space-y-6">
        <div className="border-b border-border pb-5">
          <h1 className="text-2xl font-semibold text-foreground">
            My profile & credentials
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload your qualifications and review assigned work locations.
          </p>
        </div>

        <Card className="border-border">
          <CardContent className="p-6 text-center">
            <p className="text-sm font-semibold text-foreground">
              No staff profile found for your account
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ask your organization administrator to create a staff profile for{" "}
              {user?.firstName} {user?.lastName} before uploading credentials.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const primaryLocation = staffLocation(profile);
  const primaryDepartment = staffDepartment(profile);
  const employmentLabel =
    EMPLOYMENT_TYPES.find((t) => t.value === profile.employmentType)?.label ??
    "—";

  const approvedCount = credentials.filter(
    (c) => c.status === "APPROVED",
  ).length;
  const pendingCount = credentials.filter(
    (c) => c.status === "PENDING",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            <Award className="h-6 w-6 text-primary" />
            My profile & credentials
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload your degrees, certificates, and licenses for verification by
            authorized staff.
          </p>
        </div>

        <Button
          size="sm"
          className="gap-1.5 self-start sm:self-auto"
          onClick={() => setShowUpload((v) => !v)}
        >
          {showUpload ? (
            "Hide upload form"
          ) : credentials.length > 0 ? (
            <>
              <Plus className="h-4 w-4" />
              Upload credential
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Upload credential
            </>
          )}
        </Button>
      </div>

      {/* Staff Profile Summary */}
      <Card className="border-border">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <UserCheck className="h-4 w-4 text-primary" />
              Staff profile summary
            </CardTitle>
            <CardDescription>
              Profile updates are managed by staff with profile update authority.
            </CardDescription>
          </div>
          <ProfileAvatarUpload variant="profile" />
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Name</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {staffFullName(profile)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Employee ID</dt>
              <dd className="mt-0.5 font-mono text-foreground">
                {profile.employeeNo}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Job title</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {profile.jobTitle ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Specialty</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {profile.specialty ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Primary location</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {primaryLocation?.name ?? "Unassigned"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Department</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {primaryDepartment?.name ?? "Unassigned"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Employment type</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {employmentLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Hire date</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatDate(profile.hireDate)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Location Assignments */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <MapPin className="h-4 w-4 text-primary" />
            Assigned locations
          </CardTitle>
          <CardDescription>
            Facility locations where you are currently assigned to work.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assignmentsLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading your location assignments...
            </p>
          ) : assignments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No additional location assignments recorded.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-border bg-card p-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span>{a.location?.name ?? "Location"}</span>
                      {a.isPrimary && (
                        <Badge variant="secondary" className="gap-1 text-xs">
                          <Star className="h-3 w-3" />
                          Primary
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {a.department && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {a.department.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(a.startDate)}
                        {a.endDate ? ` — ${formatDate(a.endDate)}` : ""}
                      </span>
                    </div>
                  </div>

                  <Badge
                    className={
                      a.isActive
                        ? "border-success bg-success-subtle text-success"
                        : "border-border bg-muted text-muted-foreground"
                    }
                  >
                    {a.isActive ? "Active" : "Ended"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <MfaSecurityCard />

      {/* Credentials Upload & Tracking */}
      <Card className="border-border">
        <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-base font-semibold">
              Uploaded credentials
            </CardTitle>
            <CardDescription>
              Degrees, Master&apos;s degrees, O-Level certificates, and
              practicing licenses submitted for approval.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="border-success bg-success-subtle text-success tabular-nums">
              {approvedCount} Approved
            </Badge>
            <Badge className="border-warning bg-warning-subtle text-warning tabular-nums">
              {pendingCount} Pending
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {showUpload && (
            <CredentialUploadForm
              onSuccess={() => {
                setShowUpload(false);
                refetchCredentials();
              }}
              onCancel={() => setShowUpload(false)}
            />
          )}

          <CredentialList
            credentials={credentials}
            isLoading={credentialsLoading}
            canApprove={false}
            canDelete={true}
            currentMembershipId={member?.id}
            onChanged={() => refetchCredentials()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
