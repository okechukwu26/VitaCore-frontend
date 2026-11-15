import { Badge } from "@/components/ui/badge";

export function BloodGroupGenotypeBadges({
  bloodGroup,
  genotype,
}: {
  bloodGroup?: string;
  genotype?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Badge
        variant="outline"
        className="border-destructive bg-destructive-subtle text-destructive dark:text-destructive text-xs"
      >
        {bloodGroup || "O+"}
      </Badge>
      <Badge
        variant="outline"
        className="border-primary bg-accent text-primary dark:text-primary text-xs"
      >
        {genotype || "AA"}
      </Badge>
    </div>
  );
}

export function PatientStatusBadge({ status }: { status?: string }) {
  return (
    <Badge
      variant="outline"
      className="border-success bg-success-subtle text-success dark:text-success text-xs"
    >
      {status || "ACTIVE"}
    </Badge>
  );
}
