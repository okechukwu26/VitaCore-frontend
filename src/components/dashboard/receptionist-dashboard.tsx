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
import { useBillingInvoicesQuery } from "@/hooks/query/billing";
import { useCollectPaymentMutation } from "@/hooks/mutation/billing";
import { useDispatchPatientMutation } from "@/hooks/mutation/clinical";

export function ReceptionistDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const currencySymbol = tenant?.defaultCurrency === "NGN" ? "₦" : "$";

  const [searchQuery, setSearchQuery] = useState("");
  const { data: billingQueue = [] } = useBillingInvoicesQuery(tenant?.id);
  const collectPaymentMutation = useCollectPaymentMutation();
  const dispatchPatientMutation = useDispatchPatientMutation();

  const [checkInList, setCheckInList] = useState([
    { id: "ci-1", name: "Chinedu Okeke", mrn: "MRN-2026-0912", type: "General Consultation", apptTime: "09:30 AM", status: "WAITING_TRIAGE" },
    { id: "ci-2", name: "Fatima Danjuma", mrn: "MRN-2026-0915", type: "Pediatric Follow-up", apptTime: "10:00 AM", status: "WAITING_TRIAGE" },
    { id: "ci-3", name: "David Adeleke", mrn: "MRN-2026-0920", type: "Cardiology Review", apptTime: "10:15 AM", status: "WAITING_TRIAGE" },
  ]);

  const doctorsOnDuty = [
    { name: "Dr. Amaka Okafor", room: "Room 04 (General Medicine)", queue: "4 Patients Waiting", status: "IN_CONSULTATION" },
    { name: "Dr. Chidi Bello", room: "Room 02 (Pediatrics)", queue: "2 Patients Waiting", status: "AVAILABLE" },
    { name: "Dr. Ngozi Eze", room: "Room 01 (Obstetrics)", queue: "3 Patients Waiting", status: "IN_CONSULTATION" },
  ];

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
            <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <Users className="size-3.5 mr-1" />
              Front Desk & Cashier Reception Desk 01
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Shift: Morning Front Desk
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Front Desk & Patient Intake Center
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Register new patients, dispatch arrivals to consulting clinics, and collect revenue invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white font-semibold shadow-md text-xs"
            onClick={() => toast.info("Opening Patient Intake Modal...")}
          >
            <UserPlus className="size-3.5 mr-1.5" />
            <span>Register New Patient</span>
          </Button>
        </div>
      </div>

      {/* 4 Front Desk Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Patients Checked In Today", value: "28 Arrived", sub: "3 currently awaiting queue", icon: UserCheck, color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400" },
          { title: "New Patient Registrations", value: "6 Intake", sub: "Registered this shift", icon: UserPlus, color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400" },
          { title: "Today's POS & Cash Collections", value: `${currencySymbol}485,000`, sub: "18 Invoices cleared", icon: CreditCard, color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400" },
          { title: "Doctors on Duty", value: "3 Clinicians", sub: "All rooms active", icon: Stethoscope, color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400" },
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

      {/* Main Grid: Patient Check-In / Dispatcher & POS Invoicing Terminal */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Check-In & Queue Dispatcher */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-2">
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
                  className="pl-8 text-xs h-8 rounded-lg bg-background/60"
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
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-border/50 bg-background/50 p-4 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-xs text-foreground">{p.name}</p>
                    <span className="text-[11px] text-muted-foreground">({p.mrn})</span>
                    <span className="rounded-md bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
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
                      value={selectedDocs[p.id] || "Room 04 (Dr. Okafor)"}
                      onValueChange={(val) =>
                        setSelectedDocs((prev) => ({ ...prev, [p.id]: val }))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-lg text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="Room 04 (Dr. Okafor)">Dr. Okafor (Room 04)</SelectItem>
                        <SelectItem value="Room 02 (Dr. Bello)">Dr. Bello (Room 02)</SelectItem>
                        <SelectItem value="Room 01 (Dr. Eze)">Dr. Eze (Room 01)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    size="sm"
                    className="h-8 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs shadow-xs"
                    onClick={() => {
                      handleDispatch(
                        p.id,
                        selectedDocs[p.id] || "Room 04 (Dr. Okafor)"
                      );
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
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-1">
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
                className="rounded-xl border border-border/50 bg-background/50 p-3 space-y-1 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-xs text-foreground">{doc.name}</p>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                      doc.status === "AVAILABLE"
                        ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                        : "bg-sky-500/20 text-sky-700 dark:text-sky-300"
                    }`}
                  >
                    {doc.status === "AVAILABLE" ? "Available" : "In Session"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{doc.room}</p>
                <p className="text-[10px] text-primary font-medium">{doc.queue}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* POS Invoicing & Cashier Terminal */}
      <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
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
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {billingQueue.map((inv) => (
              <div
                key={inv.id}
                className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-2 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground">{inv.patient}</span>
                  <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {inv.id}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{inv.items}</p>
                <div className="flex items-center justify-between pt-2 border-t border-border/40">
                  <span className="text-sm font-extrabold text-foreground">{inv.amount}</span>
                  <Button
                    size="sm"
                    className="h-8 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs shadow-xs"
                    onClick={() => handleCollectPayment(inv.id, inv.patient, inv.amount)}
                  >
                    <Receipt className="size-3 mr-1" />
                    Collect & Print
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
