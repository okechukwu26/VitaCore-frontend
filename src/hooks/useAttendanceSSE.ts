// src/hooks/useAttendanceSSE.ts
"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/auth-store";
import { attendanceQueryKeys } from "./query/attendance";
import { shiftQueryKeys } from "./query/shift";
import { timesheetQueryKeys } from "./query/timesheet";

export interface AttendanceSSEEventPayload {
  action:
    | "CLOCK_IN"
    | "BREAK_START"
    | "BREAK_END"
    | "CLOCK_OUT"
    | "REOPEN"
    | "AUTO_CLOCK_OUT"
    | "ADJUSTMENT";
  tenantId: string;
  userId?: string;
  attendanceId?: string;
  timestamp: string;
  data?: any;
}

export function useAttendanceSSE() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // Only connect if user is authenticated and running in the browser
    if (!accessToken || typeof window === "undefined") {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      return;
    }

    const streamUrl = `${env.apiUrl}/attendance/stream?token=${encodeURIComponent(accessToken)}`;
    const es = new EventSource(streamUrl);
    eventSourceRef.current = es;

    es.onopen = () => {
      // Stream established
    };

    es.addEventListener("connected", (event) => {
      try {
        const payload = JSON.parse(event.data);
        console.debug("[Attendance SSE] Connected:", payload);
      } catch {
        // Ignored
      }
    });

    es.addEventListener("attendance_updated", (event) => {
      try {
        const payload: AttendanceSSEEventPayload = JSON.parse(event.data);

        // Instantly invalidate TanStack Query caches so UI stays in real-time sync
        queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
        queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.active });
        queryClient.invalidateQueries({ queryKey: ["attendance"] });
        queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
        queryClient.invalidateQueries({ queryKey: timesheetQueryKeys.all });

        // Alert user if system auto-clocked out their session
        if (
          payload.action === "AUTO_CLOCK_OUT" &&
          payload.userId === currentUserId
        ) {
          toast.info(
            "Your shift attendance session was automatically concluded by the system.",
          );
        }
      } catch (err) {
        console.error("[Attendance SSE] Error parsing event data:", err);
      }
    });

    es.onerror = (err) => {
      // Browser EventSource automatically attempts reconnection
      console.debug("[Attendance SSE] Reconnecting stream...");
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [accessToken, currentUserId, queryClient]);
}
