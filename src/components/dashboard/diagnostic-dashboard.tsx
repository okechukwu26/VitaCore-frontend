"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  Microscope,
  Plus,
  Radio,
  Search,
  Upload,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth-store";
import { useLabWorklistQuery, useRadiologyWorklistQuery } from "@/hooks/query/diagnostic";
import { useEnterLabResultsMutation } from "@/hooks/mutation/diagnostic";

export function DiagnosticDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);

  const { data: labOrders = [] } = useLabWorklistQuery(tenant?.id);
  const { data: radiologyOrders = [] } = useRadiologyWorklistQuery(tenant?.id);
  const enterResultsMutation = useEnterLabResultsMutation();

  const [activeTest, setActiveTest] = useState<{
    id: string;
    patient: string;
    mrn: string;
    test: string;
    doctor: string;
    specimen: string;
  } | null>(null);

  const [resultInput, setResultInput] = useState({
    parameter1: "13.8",
    parameter2: "4.5",
    parameter3: "Negative",
    clinicalNotes: "Sample processed according to standard pathology SOP. Controls validated.",
  });

  function handleSaveResult() {
    if (!activeTest) return;

    enterResultsMutation.mutate(
      {
        orderId: activeTest.id,
        parameter1: resultInput.parameter1,
        parameter2: resultInput.parameter2,
        parameter3: resultInput.parameter3,
        clinicalNotes: resultInput.clinicalNotes,
      },
      {
        onSuccess: () => {
          setActiveTest(null);
        },
      }
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <Microscope className="size-3.5 mr-1" />
              Pathology & Diagnostic Laboratory Suite
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Bench: Hematology & Clinical Chemistry
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Laboratory & Diagnostic Worklist
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Process diagnostic specimens, record quantitative pathology findings, and sign off radiology scans.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-md text-xs"
            onClick={() => toast.info("Opening Specimen Collection Barcode Scanner...")}
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Scan Specimen Tube</span>
          </Button>
        </div>
      </div>

      {/* 4 Diagnostic Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Active Lab Worklist", value: `${labOrders.length} Samples`, sub: "Awaiting testing / validation", icon: Microscope, color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400" },
          { title: "Tests Completed Today", value: "38 Results", sub: "Avg turnaround: 24 mins", icon: CheckCircle2, color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400" },
          { title: "Radiology Requisitions", value: "2 Scans", sub: "1 Chest X-Ray • 1 US", icon: Radio, color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400" },
          { title: "Critical Path Alerts", value: "2 Flagged", sub: "High leukocytosis & glucose", icon: AlertCircle, color: "from-rose-500/20 to-red-500/10 text-rose-600 dark:text-rose-400" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br ${m.color}`}>
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-extrabold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Diagnostic Result Entry Modal */}
      {activeTest && (
        <Card className="border-2 border-amber-500 bg-card/95 shadow-2xl rounded-2xl glow-cyan animate-in fade-in-50 zoom-in-95">
          <CardHeader className="border-b border-border/60 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <Microscope className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold text-foreground">
                      Enter Pathology Results: {activeTest.test}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {activeTest.id}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    Patient: <span className="font-bold text-foreground">{activeTest.patient}</span> ({activeTest.mrn}) • Specimen: {activeTest.specimen}
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setActiveTest(null)}
                className="rounded-lg"
              >
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Hemoglobin / Primary Value (g/dL)</Label>
                <Input
                  value={resultInput.parameter1}
                  onChange={(e) => setResultInput({ ...resultInput, parameter1: e.target.value })}
                />
                <span className="text-[10px] text-muted-foreground">Ref Range: 12.0 - 16.0 g/dL</span>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Total WBC Count (x 10^9/L)</Label>
                <Input
                  value={resultInput.parameter2}
                  onChange={(e) => setResultInput({ ...resultInput, parameter2: e.target.value })}
                />
                <span className="text-[10px] text-muted-foreground">Ref Range: 4.0 - 11.0 x 10^9/L</span>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Microscopic Finding / Parasite</Label>
                <Input
                  value={resultInput.parameter3}
                  onChange={(e) => setResultInput({ ...resultInput, parameter3: e.target.value })}
                />
                <span className="text-[10px] text-muted-foreground">Expected: Negative / Not Seen</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Laboratory Scientist Remarks & Quality Control</Label>
              <textarea
                rows={2}
                className="w-full rounded-xl border border-input bg-background/60 p-3 text-xs shadow-xs"
                value={resultInput.clinicalNotes}
                onChange={(e) => setResultInput({ ...resultInput, clinicalNotes: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs rounded-xl"
                onClick={() => setActiveTest(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-md text-xs"
                onClick={handleSaveResult}
              >
                <CheckCircle2 className="size-3.5 mr-1.5" />
                Authorize & Release Diagnostic Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Grid: Lab Worklist & Radiology Suite */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Laboratory Worklist */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Laboratory Testing Worklist</CardTitle>
                <CardDescription className="text-xs">
                  Specimens collected from phlebotomy and outpatient clinics
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                {labOrders.length} Pending
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {labOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-2 hover:border-primary/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-xs text-foreground">{order.patient}</p>
                      <span className="text-[11px] text-muted-foreground">({order.mrn})</span>
                      <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        {order.id}
                      </span>
                    </div>
                    <p className="text-xs text-primary font-semibold mt-0.5">{order.test}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {order.specimen} • Ordered by <span className="font-medium text-foreground">{order.doctor}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-muted-foreground flex items-center">
                      <Clock className="size-3 mr-1" />
                      {order.ordered}
                    </span>
                    <Button
                      size="sm"
                      className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold text-xs shadow-xs"
                      onClick={() => setActiveTest(order)}
                    >
                      <span>Enter Results</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Radiology & Imaging Worklist */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Radiology & Imaging</CardTitle>
            <CardDescription className="text-xs">
              X-Ray, Ultrasound, and CT Scan orders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {radiologyOrders.map((rad) => (
              <div
                key={rad.id}
                className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-1.5 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-xs text-foreground">{rad.patient}</p>
                  <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[9px] font-bold text-sky-700 dark:text-sky-300">
                    {rad.status}
                  </span>
                </div>
                <p className="text-xs text-primary font-medium">{rad.modality}</p>
                <p className="text-[11px] text-muted-foreground">{rad.indication}</p>
                <div className="flex justify-between items-center pt-2 border-t border-border/40 text-[10px]">
                  <span className="text-muted-foreground">{rad.doctor}</span>
                  <button
                    type="button"
                    onClick={() => toast.info(`Opening DICOM viewer for ${rad.id}...`)}
                    className="font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <Upload className="size-3" />
                    Upload Scan
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
