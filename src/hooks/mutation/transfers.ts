"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  TransfersApi,
  TenantConnectionApi,
  type PatientTransfer,
  type TenantConnection,
  type PatientTransferStatus,
} from "@/lib/api/transfers";
import { transferQueryKeys } from "@/hooks/query/transfers";
import { getApiErrorMessage } from "@/lib/api/client";

export function useCreateTransferMutation(
  options?: UseMutationOptions<
    PatientTransfer,
    Error,
    Partial<PatientTransfer>
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: TransfersApi.createTransfer,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.all });
      toast.success(`Transfer initiated for ${data.patientName} (${data.mrn})`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(error, "Failed to initiate patient transfer"),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateTransferMutation(
  id: string,
  options?: UseMutationOptions<
    PatientTransfer,
    Error,
    Partial<PatientTransfer>
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Partial<PatientTransfer>) =>
      TransfersApi.updateTransfer(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.detail(id) });
      toast.success("Transfer record updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update transfer"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateTransferStatusMutation(
  id: string,
  options?: UseMutationOptions<
    PatientTransfer,
    Error,
    {
      status: PatientTransferStatus;
      destinationLocationId?: string;
      notes?: string;
    }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input) =>
      TransfersApi.updateStatus(
        id,
        input.status,
        input.notes,
        input.destinationLocationId,
      ),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.detail(id) });
      toast.success(
        `Transfer status updated to ${data.status.replace("_", " ")}`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(error, "Failed to update transfer status"),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeleteTransferMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => TransfersApi.deleteTransfer(id),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: transferQueryKeys.all });
      toast.success("Transfer record removed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(error, "Failed to delete transfer record"),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

// Tenant Connections Mutations
export function useSendTenantConnectionMutation(
  options?: UseMutationOptions<
    TenantConnection,
    Error,
    { receiverTenantId?: string; receiverTenantSlug?: string; notes?: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: TenantConnectionApi.sendConnectionRequest,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: transferQueryKeys.connections,
      });
      toast.success(`Connection request sent to ${data.receiverTenant.name}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(error, "Failed to send facility connection request"),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useRespondTenantConnectionMutation(
  options?: UseMutationOptions<
    TenantConnection,
    Error,
    { id: string; action: "accept" | "reject" | "disconnect"; notes?: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action, notes }) =>
      TenantConnectionApi.respondToConnection(id, action, notes),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: transferQueryKeys.connections,
      });
      const actionText =
        variables.action === "accept"
          ? "accepted"
          : variables.action === "reject"
            ? "declined"
            : "disconnected";
      toast.success(`Facility connection ${actionText}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(
        getApiErrorMessage(error, "Failed to process connection response"),
      );
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeleteTenantConnectionMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => TenantConnectionApi.deleteConnection(id),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: transferQueryKeys.connections,
      });
      toast.success("Facility connection removed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to remove connection"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
