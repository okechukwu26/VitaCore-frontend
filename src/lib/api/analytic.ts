import { DashboardOverviewMetrics } from "@/interface/overview";
import { apiClient } from "./client";

export async function fetchDashboardOverview(): Promise<DashboardOverviewMetrics> {
  const { data } = await apiClient.get("/dashboard");
  return data.data;
}
