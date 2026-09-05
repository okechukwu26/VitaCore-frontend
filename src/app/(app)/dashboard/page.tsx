"use client";

import { useState } from "react";
import {
  StaffSidebar,
  SidebarTabKey,
} from "@/components/dashboard/staff-sidebar";
import { AdminDashboardView } from "@/components/dashboard/admin-dashboard";
import { PatientRecordsView } from "@/components/dashboard/patient-records-view";
import { DoctorDashboardView } from "@/components/dashboard/doctor-dashboard";
import { NurseDashboardView } from "@/components/dashboard/nurse-dashboard";
import { PharmacistDashboardView } from "@/components/dashboard/pharmacist-dashboard";
import { DiagnosticDashboardView } from "@/components/dashboard/diagnostic-dashboard";
import { ReceptionistDashboardView } from "@/components/dashboard/receptionist-dashboard";
import { RoleManagementView } from "@/components/dashboard/role-management-view";
import { ComingSoonView } from "@/components/dashboard/coming-soon-view";
import { LocationsDepartmentsView } from "@/components/dashboard/location";

import Users from "@/components/dashboard/user.invite";

export default function StaffDashboardPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTabKey>("overview");

  function renderActiveView() {
    switch (activeTab) {
      case "patients":
        return <PatientRecordsView />;
      case "consultations":
        return <DoctorDashboardView />;
      case "triage":
        return <NurseDashboardView />;
      case "pharmacy":
        return <PharmacistDashboardView />;
      case "laboratory":
      case "radiology":
        return <DiagnosticDashboardView />;
      case "billing":
        return <ReceptionistDashboardView />;
      case "roles":
        return <RoleManagementView />;
      case "organization":
        return <LocationsDepartmentsView />;
      case "users":
        return <Users />;

      // Not built yet — placeholder so the nav is fully clickable while
      // you design/build each module incrementally.
      case "patient-portal":
      case "patient-transfers":
      case "appointments":
      case "queue":
      case "admissions":
      case "wards-beds":
      case "nursing":
      case "theatre":
      case "blood-bank":
      case "inventory":
      case "procurement":
      case "assets":
      case "insurance-hmo":
      case "payroll":
      case "staff-directory":
      case "rota-shifts":
      case "attendance-leave":
      case "organization":

      case "audit-log":
      case "settings":
        return <ComingSoonView tab={activeTab} />;

      case "overview":
      default:
        return <AdminDashboardView />;
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden">
      <StaffSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        className="h-full overflow-y-auto"
      />

      <main className="flex-1 h-full overflow-y-auto px-4 py-8 sm:px-8 lg:px-10 bg-background/50">
        <div className="mx-auto max-w-7xl">{renderActiveView()}</div>
      </main>
    </div>
  );
}
