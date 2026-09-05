import { Subscription } from "@/interface/subscription";
import { apiClient } from "./client";

const PATH = "/subscription-event";
export const SubscriptionApi = {
  async getCurrentSub(): Promise<Subscription> {
    const { data } = await apiClient.get(`${PATH}/current`);
    return data.data;
  },
};
