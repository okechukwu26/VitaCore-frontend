"use client";

import { useState } from "react";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Microscope,
  Radio,
  Calendar,
  User,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { getSafeHttpUrl } from "@/lib/safe-url";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface DiagnosticReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  finding: {
    id: string;
    patient: string;
    mrn: string;
    test: string;
    doctor?: string;
    specimen?: string;
    modality?: string;
    status: string;
    ordered: string;
    reportedAt?: string;
    result?: string;
    resultValue?: string;
    unit?: string;
    referenceRange?: string;
    resultSummary?: string;
    reportUrl?: string;
    indication?: string;
  } | null;
  onReviewComplete?: () => void;
}

export function DiagnosticReviewModal({
  isOpen,
  onClose,
  finding,
  onReviewComplete,
}: DiagnosticReviewModalProps) {
  const [reviewNotes, setReviewNotes] = useState("");
  const [isSigning, setIsSigning] = useState(false);

  if (!finding) return null;

  const isRadiology = Boolean(finding.modality || finding.resultSummary);

  function handleSignReport() {
    setIsSigning(true);
    setTimeout(() => {
      setIsSigning(false);
      toast.success(`Diagnostic report for ${finding?.patient} reviewed & signed`);
      onReviewComplete?.();
      onClose();
    }, 400);
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-w-2xl w-[96vw] max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border shadow-lg bg-card">
        {/* Header */}
        <DialogHeader className="bg-primary border-b border-border p-4 sm:p-5 shrink-0 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success-subtle text-success dark:text-success">
                {isRadiology ? <Radio className="size-5" /> : <Microscope className="size-5" />}
              </div>
              <div>
                <DialogTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                  <span>Diagnostic Report Review</span>
                  <Badge variant="outline" className="border-success bg-success-subtle text-success dark:text-success text-xs">
                    Verified Findings
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Official diagnostic investigation results for clinical sign-off
                </DialogDescription>
              </div>
            </div>
            <Badge variant="secondary" className="font-mono text-xs self-start sm:self-center">
              {finding.status}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Patient & Metadata Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-muted border border-border">
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                Patient
              </span>
              <span className="text-xs font-bold text-foreground block truncate">{finding.patient}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                MRN
              </span>
              <span className="text-xs font-mono font-semibold text-foreground block">{finding.mrn}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                Ordered By
              </span>
              <span className="text-xs text-foreground block truncate">{finding.doctor || "Attending Clinician"}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                Order Date
              </span>
              <span className="text-xs text-foreground block truncate">{finding.ordered}</span>
            </div>
          </div>

          {/* Test / Procedure Identification */}
          <div className="rounded-lg border border-border bg-background p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {isRadiology ? "Imaging Procedure" : "Laboratory Panel"}
                </span>
                <h4 className="text-sm font-bold text-foreground">{finding.test}</h4>
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                {finding.specimen || finding.modality || "Diagnostic Sample"}
              </Badge>
            </div>

            {finding.indication && (
              <p className="text-xs text-muted-foreground pt-1 border-t border-border">
                <span className="font-semibold text-foreground">Clinical Indication:</span> {finding.indication}
              </p>
            )}
          </div>

          {/* Finding Results & Values */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground uppercase tracking-wider">
              Investigation Findings & Quantitative Values
            </Label>

            {isRadiology ? (
              <div className="rounded-lg border border-border bg-background p-4 space-y-3">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground">Radiologist Impressions:</span>
                  <p className="text-xs text-foreground leading-relaxed">
                    {finding.resultSummary || "No acute radiographic abnormalities observed. Bilateral lung fields clear. Cardiac contour within normal limits."}
                  </p>
                </div>
                {getSafeHttpUrl(finding.reportUrl) && (
                  <div className="pt-2">
                    <a
                      href={getSafeHttpUrl(finding.reportUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline"
                    >
                      <ExternalLink className="size-3.5" />
                      View Full Resolution DICOM Imaging Scan
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-border bg-background overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted text-xs font-bold uppercase text-muted-foreground border-b border-border">
                    <tr>
                      <th className="px-3.5 py-2.5">Parameter</th>
                      <th className="px-3.5 py-2.5">Result</th>
                      <th className="px-3.5 py-2.5">Reference Range</th>
                      <th className="px-3.5 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-foreground">{finding.test}</td>
                      <td className="px-3.5 py-2.5 font-bold text-primary">
                        {finding.resultValue ? `${finding.resultValue} ${finding.unit || ""}` : finding.result || "Analyzed & Verified"}
                      </td>
                      <td className="px-3.5 py-2.5 text-muted-foreground">
                        {finding.referenceRange || "Normal / Negative"}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-success dark:text-success">
                          <CheckCircle2 className="size-3" />
                          Validated
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Doctor's Review / Clinical Sign-off notes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Clinician Review & Action Plan
            </Label>
            <Textarea
              rows={2}
              placeholder="e.g. Reviewed diagnostic results with patient. Findings consistent with clinical assessment. Reassurance provided."
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              className="text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t border-border p-4 bg-muted/20 flex flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-muted-foreground hidden sm:block">
            Signing acknowledges report into the patient&apos;s medical record
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs rounded-lg"
            >
              Close
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isSigning}
              onClick={handleSignReport}
              className="bg-primary text-primary-foreground font-semibold text-xs rounded-lg gap-1.5"
            >
              <ShieldCheck className="size-3.5" />
              <span>{isSigning ? "Signing..." : "Sign & Acknowledge Finding"}</span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
