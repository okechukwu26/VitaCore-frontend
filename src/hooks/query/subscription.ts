import { Subscription } from "@/interface/subscription";
import { SubscriptionApi } from "@/lib/api/subscription";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

const subscriptionKey = {
  curent_subscription: ["subscription-current"] as const,
};

export type getSubcriptionQueryOptions = Omit<
  UseQueryOptions<Subscription, Error>,
  "queryKey" | "queryFn"
>;

export const useGetCurrentSubscription = (
  optionS?: getSubcriptionQueryOptions,
) => {
  return useQuery<Subscription, Error>({
    queryKey: subscriptionKey.curent_subscription,
    queryFn: SubscriptionApi.getCurrentSub,
    ...optionS,
  });
};
