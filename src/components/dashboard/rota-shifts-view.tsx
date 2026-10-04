// components/rota/RotaShiftsView.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useDepartmentsQuery } from "@/hooks/query/department";
import { useGetAllLocations } from "@/hooks/query/location";
import {
  useShiftsQuery,
  useMyShiftsQuery,
  useActiveRotaStaffQuery,
  useShiftTemplatesQuery,
  useShiftTemplatePresetsQuery,
} from "@/hooks/query/rota";
import {
  useScheduleShiftMutation,
  useAutoGenerateRotaMutation,
  useDeleteShiftMutation,
  useNotifyStaffMutation,
  useCreateShiftTemplateMutation,
  useUpdateShiftTemplateMutation,
  useDeleteShiftTemplateMutation,
} from "@/hooks/mutation/rota";
import type {
  ActiveStaff,
  AutoGenerateRotaPayload,
  CreateShiftTemplatePayload,
  ShiftTemplate,
  ShiftType,
  StaffShift,
} from "@/lib/api/rota";
import { ViewMode } from "./_components/rota/types";
import {
  AutoGenerateRotaModal,
  AutoGenFormState,
} from "./_components/rota/AutoGenerateRotaModal";
import { useRotaDateRange } from "./_components/rota/use-rota-date-range";
import { useShiftScheduling } from "./_components/rota/shift/use-shift-scheduling";
import { RotaPageHeader } from "./_components/rota/RotaPageHeader";
import { RotaControlsBar } from "./_components/rota/RotaControlsBar";
import { RotaFiltersBar } from "./_components/rota/RotaFiltersBar";
import { WeeklyMatrixView } from "./_components/rota/calendar/WeeklyMatrixView";
import { DailyTimelineView } from "./_components/rota/calendar/DailyTimelineView";
import { MonthlyCalendarView } from "./_components/rota/calendar/MonthlyCalendarView";
import { ShiftDefinitionsView } from "./_components/rota/shift/ShiftDefinitionsView";
import { MyShiftsView } from "./_components/rota/shift/MyShiftsView";
import { ScheduleShiftModal } from "./_components/rota/shift/ScheduleShiftModal";
import { ShiftTemplateModal } from "./_components/rota/shift/ShiftTemplateModal";
import { NotifyStaffModal } from "./_components/rota/NotifyStaffModal";
import { ShiftDetailModal } from "./_components/rota/shift/ShiftDetailModal";
import { ConfirmDeleteDialog } from "./_components/rota/ConfirmDeleteDialog";
import { SeedStandardShiftsModal } from "./_components/rota/SeedStandardShiftsModal";
import { ShiftSwapsView } from "./_components/rota/shift/ShiftSwapsView";
import { ShiftSwapModal } from "./_components/rota/shift/ShiftSwapModal";

const EMPTY_TEMPLATE_FORM: CreateShiftTemplatePayload = {
  name: "",
  shiftType: "MORNING",
  startTime: "07:00",
  endTime: "15:00",
  color: "#3B82F6",
  departmentId: null,
  locationId: null,
  description: "",
  isActive: true,
};

export function RotaShiftsView() {
  const [viewMode, setViewMode] = useState<ViewMode>("WEEK");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const [searchQuery, setSearchQuery] = useState("");
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isAutoGenerateModalOpen, setIsAutoGenerateModalOpen] = useState(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [isSeedModalOpen, setIsSeedModalOpen] = useState(false);
  const [selectedShiftForDetail, setSelectedShiftForDetail] =
    useState<StaffShift | null>(null);
  const [swapModalShift, setSwapModalShift] = useState<StaffShift | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<ShiftTemplate | null>(
    null,
  );
  const [shiftToDelete, setShiftToDelete] = useState<string | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);

  const { data: departments = [] } = useDepartmentsQuery();
  const { data: locations = [] } = useGetAllLocations();
  const { data: activeStaffList = [] } = useActiveRotaStaffQuery(
    departmentFilter !== "ALL" ? departmentFilter : undefined,
  );
  const { data: shiftTemplates = [] } = useShiftTemplatesQuery();
  const { data: presetTemplates = [] } = useShiftTemplatePresetsQuery();

  const [templateForm, setTemplateForm] =
    useState<CreateShiftTemplatePayload>(EMPTY_TEMPLATE_FORM);
  const [autoGenForm, setAutoGenForm] = useState<AutoGenFormState>({
    periodPreset: "7_DAYS",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    departmentId: "ALL",
    wardOrLocation: "Central Clinic & Inpatient Ward",
    slotsMorning: 2,
    slotsAfternoon: 2,
    slotsNight: 1,
    slotsOnCall: 1,
    notifyStaff: true,
  });

  const { dateRange, weekDays } = useRotaDateRange(viewMode, currentDate);

  const { data: shifts = [] } = useShiftsQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,

    shiftType: shiftFilter !== "ALL" ? (shiftFilter as ShiftType) : undefined,
    search: searchQuery || undefined,
    locationId: templateForm.locationId ?? undefined,
    departmentId: templateForm.departmentId ?? undefined,
  });

  const { data: myShifts = [] } = useMyShiftsQuery();

  const {
    shiftForm,
    setShiftForm,
    selectedTemplate,
    calculatedDatetime,
    potentialOverlapWarning,
  } = useShiftScheduling(shiftTemplates, shifts);

  const scheduleMutation = useScheduleShiftMutation();
  const autoGenerateMutation = useAutoGenerateRotaMutation();
  const deleteMutation = useDeleteShiftMutation();
  const notifyMutation = useNotifyStaffMutation();
  const createTemplateMutation = useCreateShiftTemplateMutation();
  const updateTemplateMutation = useUpdateShiftTemplateMutation(
    editingTemplate?.id ?? "",
  );
  const deleteTemplateMutation = useDeleteShiftTemplateMutation();

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === "DAY") next.setDate(next.getDate() - 1);
    else if (viewMode === "MONTH") next.setMonth(next.getMonth() - 1);
    else next.setDate(next.getDate() - 7);
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === "DAY") next.setDate(next.getDate() + 1);
    else if (viewMode === "MONTH") next.setMonth(next.getMonth() + 1);
    else next.setDate(next.getDate() + 7);
    setCurrentDate(next);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftForm.shiftTemplateId && shiftTemplates.length > 0) {
      toast.error("Please select a shift definition.");
      return;
    }
    if (!shiftForm.userId) {
      toast.error("Please select a clinical staff member.");
      return;
    }
    if (!shiftForm.shiftDate) {
      toast.error("Please choose a shift date.");
      return;
    }

    try {
      await scheduleMutation.mutateAsync({
        ...shiftForm,
        shiftType: selectedTemplate?.shiftType || shiftForm.shiftType,
        startTime: selectedTemplate?.startTime || shiftForm.startTime,
        endTime: selectedTemplate?.endTime || shiftForm.endTime,
      });
      setIsScheduleModalOpen(false);
    } catch {
      // toast handled in mutation
    }
  };

  const handleTemplateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateForm.name || !templateForm.name.trim()) {
      toast.error("Please enter a shift definition name.");
      return;
    }

    try {
      if (editingTemplate) {
        await updateTemplateMutation.mutateAsync(templateForm);
      } else {
        await createTemplateMutation.mutateAsync(templateForm);
      }
      setIsTemplateModalOpen(false);
      setEditingTemplate(null);
    } catch {
      // toast handled in mutation
    }
  };

  const handleSeedPresets = () => {
    setIsSeedModalOpen(true);
  };

  const handleAutoGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: AutoGenerateRotaPayload = {
        startDate: autoGenForm.startDate,
        endDate: autoGenForm.endDate,
        departmentId:
          autoGenForm.departmentId !== "ALL"
            ? autoGenForm.departmentId
            : undefined,
        wardOrLocation: autoGenForm.wardOrLocation,
        slotsPerShift: {
          MORNING: autoGenForm.slotsMorning,
          AFTERNOON: autoGenForm.slotsAfternoon,
          NIGHT: autoGenForm.slotsNight,
          ON_CALL: autoGenForm.slotsOnCall,
        },
        notifyStaff: autoGenForm.notifyStaff,
      };

      await autoGenerateMutation.mutateAsync(payload);
      setIsAutoGenerateModalOpen(false);
    } catch {
      // toast handled in mutation
    }
  };

  const handleQuickSlotSchedule = (
    staff: ActiveStaff,
    dateStr: string,
    defaultType: ShiftType = "MORNING",
  ) => {
    const template =
      shiftTemplates.find((t) => t.shiftType === defaultType) ||
      shiftTemplates[0];

    setShiftForm({
      shiftTemplateId: template?.id || null,
      userId: staff.userId,
      role: staff.role || "Clinical Staff",
      locationId: staff.locationId || undefined,
      departmentId: staff.departmentId || undefined,
      shiftType: template?.shiftType || defaultType,
      shiftDate: dateStr,
      startTime: template?.startTime || "07:00",
      endTime: template?.endTime || "15:00",
      wardOrLocation: staff.departmentName || "General Ward",
      notes: "",
    });
    setIsScheduleModalOpen(true);
  };

  const handleScheduleFromTemplate = (tmpl: ShiftTemplate) => {
    setShiftForm({
      shiftTemplateId: tmpl.id,
      userId: "",
      role: "Clinical Staff",
      locationId: tmpl.locationId || undefined,
      departmentId: tmpl.departmentId || undefined,
      shiftType: tmpl.shiftType,
      shiftDate: new Date().toISOString().slice(0, 10),
      startTime: tmpl.startTime,
      endTime: tmpl.endTime,
      wardOrLocation: tmpl.departmentName || "General Ward",
      notes: tmpl.description || "",
    });
    setIsScheduleModalOpen(true);
  };

  const openNewScheduleModal = () => {
    const defaultTmpl = shiftTemplates[0];
    const defaultStaff = activeStaffList[0];
    setShiftForm({
      shiftTemplateId: defaultTmpl?.id || null,
      userId: defaultStaff?.userId || "",
      role: defaultStaff?.role || "Clinical Staff",
      locationId:
        defaultStaff?.locationId || defaultTmpl?.locationId || undefined,
      departmentId:
        defaultStaff?.departmentId || defaultTmpl?.departmentId || undefined,
      shiftType: defaultTmpl?.shiftType || "MORNING",
      shiftDate: new Date().toISOString().slice(0, 10),
      startTime: defaultTmpl?.startTime || "07:00",
      endTime: defaultTmpl?.endTime || "15:00",
      wardOrLocation: defaultStaff?.departmentName || "General Ward",
      notes: "",
    });
    setIsScheduleModalOpen(true);
  };

  const openNewTemplateModal = () => {
    setEditingTemplate(null);
    setTemplateForm(EMPTY_TEMPLATE_FORM);
    setIsTemplateModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <RotaPageHeader
        onOpenNotify={() => setIsNotifyModalOpen(true)}
        onOpenAutoGenerate={() => setIsAutoGenerateModalOpen(true)}
        onOpenNewTemplate={openNewTemplateModal}
        onOpenScheduleShift={openNewScheduleModal}
      />

      <RotaControlsBar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        myShiftsCount={myShifts.length}
        currentDate={currentDate}
        dateRange={dateRange}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={() => setCurrentDate(new Date())}
      />

      {viewMode !== "TEMPLATES" && (
        <RotaFiltersBar
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          templateForm={templateForm}
          setTemplateForm={setTemplateForm}
          locations={locations}
          shiftFilter={shiftFilter}
          onShiftFilterChange={setShiftFilter}
        />
      )}

      {viewMode === "WEEK" && (
        <WeeklyMatrixView
          activeStaffList={activeStaffList}
          shifts={shifts}
          weekDays={weekDays}
          onQuickSlotSchedule={handleQuickSlotSchedule}
          onSelectShift={setSelectedShiftForDetail}
        />
      )}

      {viewMode === "DAY" && (
        <DailyTimelineView
          shifts={shifts}
          currentDate={currentDate}
          onSelectShift={setSelectedShiftForDetail}
          onDeleteShift={setShiftToDelete}
        />
      )}

      {viewMode === "MONTH" && (
        <MonthlyCalendarView
          currentDate={currentDate}
          shifts={shifts}
          onSelectDay={(date: Date) => {
            setCurrentDate(date);
            setViewMode("DAY");
          }}
        />
      )}

      {viewMode === "TEMPLATES" && (
        <ShiftDefinitionsView
          shiftTemplates={shiftTemplates}
          locations={locations}
          departments={departments}
          onSeedPresets={handleSeedPresets}
          onNewTemplate={openNewTemplateModal}
          onEditTemplate={(tmpl: ShiftTemplate) => {
            setEditingTemplate(tmpl);
            setTemplateForm({
              name: tmpl.name,
              shiftType: tmpl.shiftType,
              startTime: tmpl.startTime,
              endTime: tmpl.endTime,
              color: tmpl.color || "#3B82F6",
              departmentId: tmpl.departmentId || null,
              locationId: tmpl.locationId || null,
              description: tmpl.description || "",
              isActive: tmpl.isActive,
            });
            setIsTemplateModalOpen(true);
          }}
          onDeleteTemplate={setTemplateToDelete}
          onScheduleFromTemplate={handleScheduleFromTemplate}
        />
      )}

      {viewMode === "MY_SHIFTS" && (
        <MyShiftsView
          myShifts={myShifts}
          onSelectShift={setSelectedShiftForDetail}
          onRequestSwap={(shift) => setSwapModalShift(shift)}
        />
      )}

      {viewMode === "SWAPS" && <ShiftSwapsView />}

      <ScheduleShiftModal
        open={isScheduleModalOpen}
        onOpenChange={setIsScheduleModalOpen}
        shiftTemplates={shiftTemplates}
        activeStaffList={activeStaffList}
        locations={locations}
        departments={departments}
        shiftForm={shiftForm}
        setShiftForm={setShiftForm}
        selectedTemplate={selectedTemplate}
        calculatedDatetime={calculatedDatetime}
        potentialOverlapWarning={potentialOverlapWarning}
        onSeedPresets={handleSeedPresets}
        onSubmit={handleScheduleSubmit}
        isSubmitting={scheduleMutation.isPending}
      />

      <ShiftTemplateModal
        open={isTemplateModalOpen}
        onOpenChange={setIsTemplateModalOpen}
        editingTemplate={editingTemplate}
        templateForm={templateForm}
        setTemplateForm={setTemplateForm}
        locations={locations}
        departments={departments}
        onSubmit={handleTemplateSubmit}
        isSubmitting={
          createTemplateMutation.isPending || updateTemplateMutation.isPending
        }
      />

      <AutoGenerateRotaModal
        open={isAutoGenerateModalOpen}
        onOpenChange={setIsAutoGenerateModalOpen}
        autoGenForm={autoGenForm}
        setAutoGenForm={setAutoGenForm}
        departments={departments}
        onSubmit={handleAutoGenerateSubmit}
        isSubmitting={autoGenerateMutation.isPending}
      />

      <NotifyStaffModal
        open={isNotifyModalOpen}
        onOpenChange={setIsNotifyModalOpen}
        dateRange={dateRange}
        shiftsCount={shifts.length}
        isSending={notifyMutation.isPending}
        onSend={async () => {
          try {
            await notifyMutation.mutateAsync({
              startDate: dateRange.start,
              endDate: dateRange.end,
              departmentId:
                departmentFilter !== "ALL" ? departmentFilter : undefined,
            });
            setIsNotifyModalOpen(false);
          } catch {
            // toast handled in mutation
          }
        }}
      />

      <ShiftDetailModal
        shift={selectedShiftForDetail}
        onOpenChange={(open: boolean) =>
          !open && setSelectedShiftForDetail(null)
        }
        isDeleting={deleteMutation.isPending}
        onRequestSwap={(shift) => setSwapModalShift(shift)}
        onDelete={async (shiftId: string) => {
          await deleteMutation.mutateAsync(shiftId);
          setSelectedShiftForDetail(null);
        }}
      />

      <ShiftSwapModal
        open={Boolean(swapModalShift)}
        onOpenChange={(open) => !open && setSwapModalShift(null)}
        shift={swapModalShift}
      />

      <ConfirmDeleteDialog
        open={!!shiftToDelete}
        onOpenChange={(open: boolean) => !open && setShiftToDelete(null)}
        title="Remove Duty Shift?"
        description="Are you sure you want to cancel and remove this shift from the active duty roster?"
        confirmLabel="Delete Shift"
        pendingLabel="Removing..."
        isPending={deleteMutation.isPending}
        onConfirm={async () => {
          if (shiftToDelete) {
            await deleteMutation.mutateAsync(shiftToDelete);
            setShiftToDelete(null);
          }
        }}
      />

      <ConfirmDeleteDialog
        open={!!templateToDelete}
        onOpenChange={(open: boolean) => !open && setTemplateToDelete(null)}
        title="Remove Shift Definition?"
        description="Are you sure you want to remove this shift template? Existing rota assignments will retain their shift hours."
        confirmLabel="Delete Definition"
        pendingLabel="Removing..."
        isPending={deleteTemplateMutation.isPending}
        onConfirm={async () => {
          if (templateToDelete) {
            await deleteTemplateMutation.mutateAsync(templateToDelete);
            setTemplateToDelete(null);
          }
        }}
      />

      <SeedStandardShiftsModal
        open={isSeedModalOpen}
        onOpenChange={setIsSeedModalOpen}
        locations={locations}
        existingTemplates={shiftTemplates}
      />
    </div>
  );
}
