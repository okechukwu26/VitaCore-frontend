import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type PaymentProvider = "PAYSTACK" | "FLUTTERWAVE" | "STRIPE";

export const PAYMENT_PROVIDER_CONFIG: Record<
  PaymentProvider,
  { label: string; enabled: boolean; disabledReason?: string }
> = {
  PAYSTACK: {
    label: "Paystack",
    enabled: true,
  },
  FLUTTERWAVE: {
    label: "Flutterwave",
    enabled: false,
    disabledReason: "Coming soon (API keys pending)",
  },
  STRIPE: {
    label: "Stripe",
    enabled: false,
    disabledReason: "Coming soon (API keys pending)",
  },
};

export interface InitializeSubscriptionPaymentInput {
  planId: string;
  planPriceId: string;
  provider: PaymentProvider;
  email: string;
  callbackUrl?: string;
  convertNow?: boolean;
}

export interface InitializeSubscriptionPaymentResult {
  authorizationUrl: string | null;
  internalRef: string | null;
  subscriptionId: string;
  changeType?: string;
  message?: string;
}

export interface VerifyPaymentResult {
  status: "success" | "failed" | "pending" | "not_found";
  payment: any;
  subscription?: any;
  message: string;
}

export const PaymentApi = {
  async initializeSubscription(
    input: InitializeSubscriptionPaymentInput,
  ): Promise<InitializeSubscriptionPaymentResult> {
    return unwrapApiResponse<InitializeSubscriptionPaymentResult>(
      apiClient.post("/payment/subscriptions/initialize", input),
    );
  },

  async verifyPayment(reference: string): Promise<VerifyPaymentResult> {
    return unwrapApiResponse<VerifyPaymentResult>(
      apiClient.get(`/payment/verify/${encodeURIComponent(reference)}`),
    );
  },
};

