"use client";

import { useMutation } from "@tanstack/react-query";
import {
  PaymentApi,
  type InitializeSubscriptionPaymentInput,
  type InitializeSubscriptionPaymentResult,
  type VerifyPaymentResult,
} from "@/lib/api/payment";

export function useInitializeSubscriptionMutation() {
  return useMutation<
    InitializeSubscriptionPaymentResult,
    Error,
    InitializeSubscriptionPaymentInput
  >({
    mutationFn: (input) => PaymentApi.initializeSubscription(input),
  });
}

export function useVerifyPaymentMutation() {
  return useMutation<VerifyPaymentResult, Error, string>({
    mutationFn: (reference: string) => PaymentApi.verifyPayment(reference),
  });
}

