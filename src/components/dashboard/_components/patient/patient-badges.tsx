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
        className="border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[10px]"
      >
        {bloodGroup || "O+"}
      </Badge>
      <Badge
        variant="outline"
        className="border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300 text-[10px]"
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
      className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px]"
    >
      {status || "ACTIVE"}
    </Badge>
  );
}
