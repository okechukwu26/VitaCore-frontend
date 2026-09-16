import { Mail, Phone } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { BloodGroupGenotypeBadges, PatientStatusBadge } from "./patient-badges";
import type { Patient } from "./types";
import { PatientRecord } from "@/lib/api/patient";

export function PatientTableRow({ patient: p }: { patient: PatientRecord }) {
  return (
    <tr className="hover:bg-muted/30 transition-colors">
      <td className="px-6 py-4">
        <div className="font-bold text-foreground text-sm">
          {p.firstName} {p.lastName} {p.otherNames ? `(${p.otherNames})` : ""}
        </div>
        <div className="font-mono text-[11px] text-sky-600 dark:text-sky-400 font-semibold">
          {p.medicalRecordNo}
        </div>
      </td>
      <td className="px-4 py-4 text-muted-foreground">
        {p.gender} • {p.dateOfBirth ? p.dateOfBirth : "DOB not set"}
      </td>
      <td className="px-4 py-4">
        <BloodGroupGenotypeBadges
          bloodGroup={p.bloodGroup}
          genotype={p.genotype}
        />
      </td>
      <td className="px-4 py-4">
        <div className="text-muted-foreground">
          {p.phone && (
            <p className="flex items-center gap-1">
              <Phone className="size-3 text-muted-foreground" /> {p.phone}
            </p>
          )}
          {p.email && (
            <p className="flex items-center gap-1">
              <Mail className="size-3 text-muted-foreground" /> {p.email}
            </p>
          )}
        </div>
      </td>
      <td className="px-4 py-4">
        <PatientStatusBadge status={p.status} />
      </td>
      <td className="px-6 py-4 text-right">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10"
          onClick={() =>
            toast.info(`Viewing EHR record for ${p.firstName} ${p.lastName}`)
          }
        >
          View EHR
        </Button>
      </td>
    </tr>
  );
}
