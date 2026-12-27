"use client";

import { useState } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FilePlus,
  HeartHandshake,
  Plus,
  Receipt,
  Search,
  Stethoscope,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth-store";
import { CardGridSkeleton } from "@/components/ui/loading-skeletons";
import { useBillingInvoicesQuery } from "@/hooks/query/billing";
import { useCollectPaymentMutation } from "@/hooks/mutation/billing";
import { useDispatchPatientMutation } from "@/hooks/mutation/clinical";

export function ReceptionistDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const currencySymbol = tenant?.defaultCurrency === "NGN" ? "₦" : "$";

  const [searchQuery, setSearchQuery] = useState("");
  const { data: billingQueue = [], isLoading: isBillingLoading } = useBillingInvoicesQuery(tenant?.id);
  const collectPaymentMutation = useCollectPaymentMutation();
  const dispatchPatientMutation = useDispatchPatientMutation();

  const [checkInList, setCheckInList] = useState<Array<{
    id: string; name: string; mrn: string; type: string; apptTime: string; status: string;
  }>>([]);
  const doctorsOnDuty: Array<{
    name: string; room: string; queue: string; status: string;
  }> = [];

  const [selectedDocs, setSelectedDocs] = useState<Record<string, string>>({});

  function handleDispatch(patientId: string, doctorRoom: string) {
    dispatchPatientMutation.mutate(
      { patientId, consultingRoom: doctorRoom },
      {
        onSuccess: () => {
          setCheckInList(checkInList.filter((p) => p.id !== patientId));
        },
      }
    );
  }

  function handleCollectPayment(invId: string, patient: string, amount: string) {
    collectPaymentMutation.mutate({
      invoiceId: invId,
      patientName: patient,
      amount,
    });
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-success bg-success-subtle text-success dark:text-success">
              <Users className="size-3.5 mr-1" />
              Front Desk & Cashier Reception Desk 01
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Shift: Morning Front Desk
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Front Desk & Patient Intake Center
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Register new patients, dispatch arrivals to consulting clinics, and collect revenue invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
            onClick={() => toast.info("Opening Patient Intake Modal...")}
          >
            <UserPlus className="size-3.5 mr-1.5" />
            <span>Register New Patient</span>
          </Button>
        </div>
      </div>

      {/* Front-desk metrics are unavailable until a tenant-scoped analytics endpoint is provided. */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Patients Checked In Today", value: "Unavailable", sub: "Live check-in metrics are not connected", icon: UserCheck, color: "from-emerald-500/20 to-teal-500/10 text-success dark:text-success" },
          { title: "New Patient Registrations", value: "Unavailable", sub: "Live registration metrics are not connected", icon: UserPlus, color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info" },
          { title: "Today's POS & Cash Collections", value: "Unavailable", sub: "Live collection metrics are not connected", icon: CreditCard, color: "from-violet-500/20 to-purple-500/10 text-info dark:text-info" },
          { title: "Doctors on Duty", value: "Unavailable", sub: "Live clinician availability is not connected", icon: Stethoscope, color: "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid: Patient Check-In / Dispatcher & POS Invoicing Terminal */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Check-In & Queue Dispatcher */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-bold">Patient Check-In & Clinic Dispatcher</CardTitle>
                <CardDescription className="text-xs">
                  Assign checked-in patients to available consulting doctors or triage
                </CardDescription>
              </div>
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search MRN or name..."
                  className="pl-8 text-xs h-8 rounded-lg bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {checkInList.map((p) => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-border bg-background p-4 hover:border-primary transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-xs text-foreground">{p.name}</p>
                    <span className="text-xs text-muted-foreground">({p.mrn})</span>
                    <span className="rounded-md bg-info-subtle px-2 py-0.5 text-xs font-bold text-info dark:text-info">
                      {p.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Appointment: <span className="font-semibold text-foreground">{p.apptTime}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-48">
                    <Select
                      value={selectedDocs[p.id]}
                      onValueChange={(val) =>
                        setSelectedDocs((prev) => ({ ...prev, [p.id]: val }))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-lg text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg">
                        <SelectItem value="unavailable" disabled>No clinicians are available</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    size="sm"
                    className="h-8 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-xs"
                    loading={dispatchPatientMutation.isPending}
                    disabled={!selectedDocs[p.id]}
                    onClick={() => {
                      const doctorRoom = selectedDocs[p.id];
                      if (doctorRoom) handleDispatch(p.id, doctorRoom);
                    }}
                  >
                    <span>Dispatch</span>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Doctor Room Rostering & Availability */}
        <Card className="border-border bg-card lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Doctor Roster Status</CardTitle>
            <CardDescription className="text-xs">
              Live consulting room activity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {doctorsOnDuty.map((doc) => (
              <div
                key={doc.name}
                className="rounded-lg border border-border bg-background p-3 space-y-1 hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-xs text-foreground">{doc.name}</p>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                      doc.status === "AVAILABLE"
                        ? "bg-success-subtle text-success dark:text-success"
                        : "bg-info-subtle text-info dark:text-info"
                    }`}
                  >
                    {doc.status === "AVAILABLE" ? "Available" : "In Session"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{doc.room}</p>
                <p className="text-xs text-primary font-medium">{doc.queue}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* POS Invoicing & Cashier Terminal */}
      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold">Point of Sale (POS) Billing & Invoicing</CardTitle>
              <CardDescription className="text-xs">
                Collect payments for outpatient encounters, diagnostics, and dispensings
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">
              {billingQueue.length} Unpaid Invoices
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isBillingLoading ? (
            <CardGridSkeleton count={3} />
          ) : billingQueue.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No unpaid invoices in the queue.
            </p>
          ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {billingQueue.map((inv) => (
              <div
                key={inv.id}
                className="rounded-lg border border-border bg-background p-4 space-y-2 hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground">{inv.patient}</span>
                  <span className="rounded-md bg-warning-subtle px-1.5 py-0.5 text-xs font-bold text-warning dark:text-warning">
                    {inv.id}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{inv.items}</p>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-sm font-semibold text-foreground">{inv.amount}</span>
                  <Button
                    size="sm"
                    className="h-8 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-xs"
                    loading={collectPaymentMutation.isPending}
                    onClick={() => handleCollectPayment(inv.id, inv.patient, inv.amount)}
                  >
                    {!collectPaymentMutation.isPending && (
                      <Receipt className="size-3 mr-1" />
                    )}
                    Collect & Print
                  </Button>
                </div>
              </div>
            ))}
          </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
