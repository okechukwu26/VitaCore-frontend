"use client";

import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  AuthApi,
  type IdentifyUserResult,
  type LoginMfaRequiredResult,
  type LoginResult,
  type PatientLoginResult,
  type IdentifyPatientResult,
  type PatientRegisterInput,
  type PatientRegisterResult,
  type SignupTenantResult,
} from "@/lib/api/auth";
import { getApiErrorMessage } from "@/lib/api/client";
import { useAuthStore } from "@/stores/auth-store";

export const authMutationKeys = {
  identify: ["auth", "identify"] as const,
  login: ["auth", "login"] as const,
  signup: ["tenant", "signup"] as const,
  patientRegister: ["patient-auth", "register"] as const,
  patientLogin: ["patient-auth", "login"] as const,
  patientIdentify: ["patient-auth", "identify"] as const,
  forgetPassword: ["forget_password"] as const,
  resetPassword: ["reset_password"] as const,
  changePassword: ["change_password"] as const,
};

export function useIdentifyUserMutation(
  options?: UseMutationOptions<
    IdentifyUserResult,
    Error,
    { email: string; password: string }
  >,
) {
  return useMutation({
    mutationKey: authMutationKeys.identify,
    mutationFn: AuthApi.identifyUser,
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to verify credentials"));
    },
    ...options,
  });
}

export function useLoginUserMutation(
  options?: UseMutationOptions<
    LoginResult | LoginMfaRequiredResult,
    Error,
    {
      tenantId: string;
      email: string;
      password: string;
      mfaCode?: string;
      mfaPassword?: string;
      mfaAssertion?: import("@/lib/webauthn").WebAuthnAssertionPayload;
    }
  >,
) {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationKey: authMutationKeys.login,
    mutationFn: AuthApi.loginUser,
    ...options,
    onSuccess: (data, variables, context) => {
      if (!("mfaRequired" in data && data.mfaRequired)) {
        setSession(data as LoginResult);
      }
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Login failed. Please check your credentials.",
        ),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
export function useForgetPassword(
  options?: UseMutationOptions<any, Error, { email: string }>,
) {
  return useMutation({
    mutationKey: authMutationKeys.forgetPassword,
    mutationFn: AuthApi.forgetPassword,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success(data.data.message);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "invalid email"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
export function useResetPassword(
  options?: UseMutationOptions<any, Error, { code: string; password: string }>,
) {
  return useMutation({
    mutationKey: authMutationKeys.resetPassword,
    mutationFn: AuthApi.resetPassword,
    ...options,
    onSuccess: (data, variables, context) => {
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "invalid email"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
export function useChangeUserPassword(
  options?: UseMutationOptions<
    any,
    Error,
    { oldPassword: string; newPassword: string }
  >,
) {
  return useMutation({
    mutationKey: authMutationKeys.changePassword,
    mutationFn: AuthApi.ChangeUserPassword,
    ...options,
    onSuccess: (data, variables, context) => {
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "invalid email"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useSignupTenantMutation(
  options?: UseMutationOptions<
    SignupTenantResult,
    Error,
    {
      tenantName: string;
      ownerFirstName: string;
      ownerLastName: string;
      ownerEmail: string;
      ownerPassword: string;
      currency?: string;
      country?: string;
      timezone?: string;
    }
  >,
) {
  return useMutation({
    mutationKey: authMutationKeys.signup,
    mutationFn: AuthApi.signupTenant,
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Organization registration failed."),
      );
    },
    ...options,
  });
}

export function useRegisterPatientMutation(
  options?: UseMutationOptions<
    PatientRegisterResult,
    Error,
    PatientRegisterInput
  >,
) {
  const setPatientSession = useAuthStore((state) => state.setPatientSession);

  return useMutation({
    mutationKey: authMutationKeys.patientRegister,
    mutationFn: AuthApi.registerPatient,
    ...options,
    onSuccess: (data, variables, context) => {
      setPatientSession(data);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Patient registration failed."));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useLoginPatientMutation(
  options?: UseMutationOptions<
    PatientLoginResult,
    Error,
    { tenantId: string; email: string; password: string }
  >,
) {
  const setPatientSession = useAuthStore((state) => state.setPatientSession);

  return useMutation({
    mutationKey: authMutationKeys.patientLogin,
    mutationFn: AuthApi.loginPatient,
    ...options,
    onSuccess: (data, variables, context) => {
      setPatientSession(data);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Patient sign-in failed. Please check credentials.",
        ),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useIdentifyPatientMutation(
  options?: UseMutationOptions<
    IdentifyPatientResult,
    Error,
    { email: string; password: string }
  >,
) {
  return useMutation({
    mutationKey: authMutationKeys.patientIdentify,
    mutationFn: AuthApi.identifyPatient,
    ...options,
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(
          error,
          "We could not verify your patient portal credentials.",
        ),
      );
      if (options?.onError) (options.onError as any)(error, variables, context);
    },
  });
}
