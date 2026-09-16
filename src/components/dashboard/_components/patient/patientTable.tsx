import { Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { PatientTableRow } from "./patient-table-row";
import type { Patient } from "./types";
import { PatientRecord } from "@/lib/api/patient";

export function PatientTable({ patients }: { patients: PatientRecord[] }) {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center justify-between">
          <span>Enrolled Patients</span>
          <Badge variant="secondary" className="text-xs">
            {patients?.length} Results
          </Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Directly access clinical records, triage vitals, and consultation
          histories.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 text-muted-foreground uppercase font-bold text-[10px] tracking-wider border-y border-border/60">
              <tr>
                <th className="px-6 py-3">Patient Name & MRN</th>
                <th className="px-4 py-3">Demographics</th>
                <th className="px-4 py-3">Blood Group / Genotype</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {patients?.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-muted-foreground"
                  >
                    <Users className="size-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-sm">No patients found</p>
                    <p className="text-xs">
                      Try adjusting your search criteria or register a new
                      patient.
                    </p>
                  </td>
                </tr>
              ) : (
                patients?.map((p) => <PatientTableRow key={p.id} patient={p} />)
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
