"use client";

import { useState } from "react";
import {
  StaffSidebar,
  SidebarTabKey,
} from "@/components/dashboard/staff-sidebar";
import { AdminDashboardView } from "@/components/dashboard/admin-dashboard";
import { PatientRecordsView } from "@/components/dashboard/patient-records-view";
import { DoctorDashboardView } from "@/components/dashboard/doctor-dashboard";
import { TriageVitalsView } from "@/components/dashboard/triage-vitals-view";
import { PharmacistDashboardView } from "@/components/dashboard/pharmacist-dashboard";
import { LaboratoryView } from "@/components/dashboard/laboratory-view";
import { RadiologyView } from "@/components/dashboard/radiology-view";
import { RoleManagementView } from "@/components/dashboard/role-management-view";
import { LocationsDepartmentsView } from "@/components/dashboard/location";
import { PatientPortalView } from "@/components/dashboard/patient-portal-view";
import { PatientTransfersView } from "@/components/dashboard/patient-transfers-view";
import { AppointmentsView } from "@/components/dashboard/appointments-view";
import { MyAppointmentsView } from "@/components/dashboard/my-appointments-view";
import { QueueManagementView } from "@/components/dashboard/queue-management-view";
import { AdmissionsView } from "@/components/dashboard/admissions-view";
import { WardsBedsView } from "@/components/dashboard/wards-beds-view";
import { NursingCareView } from "@/components/dashboard/nursing-care-view";
import { InventorySuppliesView } from "@/components/dashboard/inventory-supplies-view";
import { ProcurementView } from "@/components/dashboard/procurement-view";
import { AssetsMaintenanceView } from "@/components/dashboard/assets-maintenance-view";
import { TheatreSurgeryView } from "@/components/dashboard/theatre-surgery-view";
import { BloodBankView } from "@/components/dashboard/blood-bank-view";
import { BillingInvoicesView } from "@/components/dashboard/billing-invoices-view";
import { InsuranceHmoView } from "@/components/dashboard/insurance-hmo-view";
import { PayrollView } from "@/components/dashboard/payroll-view";
import { StaffDirectoryView } from "@/components/dashboard/staff-directory-view";
import { MyCredentialsView } from "@/components/dashboard/my-credentials-view";
import { RotaShiftsView } from "@/components/dashboard/rota-shifts-view";
import { AttendanceLeaveView } from "@/components/dashboard/attendance-leave-view";
import { MyEodView } from "@/components/dashboard/my-eod-view";
import { AttendanceRecordsView } from "@/components/dashboard/attendance-records-view";
import { TimesheetsView } from "@/components/dashboard/timesheet-view";
import { CalendarView } from "@/components/dashboard/calendar-view";
import { LeaveRequestsView } from "@/components/dashboard/leave-requests-view";
import { ShiftSwapsView } from "@/components/dashboard/_components/rota/shift/ShiftSwapsView";
import { AuditLogView } from "@/components/dashboard/audit-log-view";
import { ComplianceView } from "@/components/dashboard/compliance-view";
import { TenantSettingsView } from "@/components/dashboard/tenant-settings-view";
import Users from "@/components/dashboard/user.invite";

export default function StaffDashboardPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [usersDefaultTab, setUsersDefaultTab] = useState<"users" | "invites">(
    "users",
  );
  const [activeTab, setActiveTab] = useState<SidebarTabKey>(() => {
    if (typeof window === "undefined") return "overview";
    try {
      const activeSession = localStorage.getItem("vitalcore_active_consultation_session");
      if (activeSession) {
        const parsed = JSON.parse(activeSession);
        if (parsed?.appointmentId) {
          return "my-appointments";
        }
      }
      const savedTab = localStorage.getItem("vitalcore_active_tab") as SidebarTabKey;
      if (savedTab) return savedTab;
    } catch { }
    return "overview";
  });

  const handleSelectTab = (tab: SidebarTabKey) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      localStorage.setItem("vitalcore_active_tab", tab);
    }
  };

  const handleInviteStaff = () => {
    setUsersDefaultTab("invites");
    handleSelectTab("users");
  };

  function renderActiveView() {
    switch (activeTab) {
      // Clinical & Patient Care
      case "patients":
        return <PatientRecordsView />;
      case "patient-portal":
        return <PatientPortalView />;
      case "patient-transfers":
        return <PatientTransfersView />;
      case "appointments":
        return <AppointmentsView />;
      case "my-appointments":
        return <MyAppointmentsView />;
      case "queue":
        return <QueueManagementView />;
      case "consultations":
        return <DoctorDashboardView />;
      case "triage":
        return <TriageVitalsView />;

      // Inpatient & Nursing Care
      case "admissions":
        return <AdmissionsView />;
      case "wards-beds":
        return <WardsBedsView />;
      case "nursing":
        return <NursingCareView />;

      // Pharmacy & Supply Chain
      case "pharmacy":
        return <PharmacistDashboardView onSelectTab={handleSelectTab} />;
      case "inventory":
        return <InventorySuppliesView onSelectTab={handleSelectTab} />;
      case "procurement":
        return <ProcurementView onSelectTab={handleSelectTab} />;
      case "assets":
        return <AssetsMaintenanceView onSelectTab={handleSelectTab} />;


      // Diagnostics & Theatre
      case "laboratory":
        return <LaboratoryView />;
      case "radiology":
        return <RadiologyView />;
      case "theatre":
        return <TheatreSurgeryView />;
      case "blood-bank":
        return <BloodBankView />;

      // Financial & Operations
      case "billing":
        return <BillingInvoicesView />;
      case "insurance-hmo":
        return <InsuranceHmoView />;
      case "payroll":
        return <PayrollView />;

      // Human Resources & Staff Management
      case "staff-directory":
        return <StaffDirectoryView />;
      case "my-credentials":
        return <MyCredentialsView />;
      case "my-calendar":
        return <CalendarView mine={true} />;
      case "facility-calendar":
        return <CalendarView mine={false} />;
      case "leave-requests":
        return <LeaveRequestsView defaultTab="mine" />;
      case "shift-swaps":
        return <ShiftSwapsView />;
      case "rota-shifts":
        return <RotaShiftsView />;
      case "attendance-leave":
        return <AttendanceLeaveView />;
      case "my-attendance":
        return <AttendanceRecordsView mine />;
      case "attendance":
        return <AttendanceRecordsView />;
      case "my-eod":
        return <MyEodView mine />;
      case "eod":
        return <MyEodView />;
      case "my-timesheets":
        return <TimesheetsView mine />;
      case "timesheets":
        return <TimesheetsView />;

      // Administration & Security
      case "organization":
        return <LocationsDepartmentsView />;
      case "roles":
        return <RoleManagementView />;
      case "users":
        return <Users defaultTab={usersDefaultTab} />;
      case "audit-log":
        return <AuditLogView />;
      case "compliance":
        return <ComplianceView />;
      case "settings":
        return <TenantSettingsView />;

      // Main Overview
      case "overview":
      default:
        return <AdminDashboardView onInviteStaff={handleInviteStaff} />;
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden">
      <StaffSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        className="h-full overflow-y-auto"
      />

      <main className="flex-1 h-full overflow-y-auto px-4 py-8 sm:px-8 lg:px-10 bg-background">
        <div className="mx-auto max-w-7xl">{renderActiveView()}</div>
      </main>
    </div>
  );
}