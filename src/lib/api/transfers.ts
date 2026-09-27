import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { PaginatedDataRes } from "@/interface/http";

export type TransportMode =
  | "ALS_AMBULANCE"
  | "BLS_AMBULANCE"
  | "CRITICAL_AIR"
  | "PRIVATE_VEHICLE"
  | "OTHER";

export type TransferUrgency = "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";

export type PatientTransferStatus =
  | "PENDING"
  | "APPROVED"
  | "IN_TRANSIT"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type TenantConnectionStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "DISCONNECTED";

export interface TenantConnection {
  id: string;
  requesterTenantId: string;
  receiverTenantId: string;
  status: TenantConnectionStatus;
  notes?: string | null;
  respondedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  requesterTenant: {
    id: string;
    name: string;
    slug: string;
    email?: string | null;
    phone?: string | null;
    logoUrl?: string | null;
  };
  receiverTenant: {
    id: string;
    name: string;
    slug: string;
    email?: string | null;
    phone?: string | null;
    logoUrl?: string | null;
  };
  initiatedByMembership?: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  } | null;
  respondedByMembership?: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  } | null;
}

export interface AvailableTenantDirectoryItem {
  id: string;
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
  website?: string | null;
}

export interface PatientTransfer {
  id: string;
  sourceTenantId: string;
  destinationTenantId?: string | null;
  tenantConnectionId?: string | null;
  destinationFacility: string;
  patientId?: string | null;
  patientName: string;
  mrn: string;
  gender?: string | null;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  transferReason: string;
  clinicalSummary?: string | null;
  transportMode: TransportMode;
  urgency: TransferUrgency;
  status: PatientTransferStatus;
  dispatchedByMembershipId?: string | null;
  receivingDoctor?: string | null;
  accompanyingNurse?: string | null;
  dispatchedAt?: string | null;
  receivedAt?: string | null;
  completedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  sourceTenant?: {
    id: string;
    name: string;
    slug: string;
    phone?: string | null;
    email?: string | null;
  };
  destinationTenant?: {
    id: string;
    name: string;
    slug: string;
    phone?: string | null;
    email?: string | null;
  } | null;
  patient?: {
    id: string;
    medicalRecordNo: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    email?: string | null;
    bloodGroup?: string | null;
    genotype?: string | null;
  } | null;
  dispatchedByMembership?: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  } | null;
}

export interface TransferQuery {
  page: number;
  limit: number;
  direction?: "sent" | "received" | "all";
  status?: string;
  urgency?: string;
  search?: string;
}

export interface ConnectionQuery {
  page: number;
  limit: number;
  type?: "sent" | "received" | "all";
  status?: string;
  search?: string;
}

export const TransfersApi = {
  async getTransfers(
    params?: Partial<TransferQuery>,
  ): Promise<PatientTransfer[]> {
    try {
      const res = await unwrapApiResponse<any>(
        apiClient.get("/transfers", { params }),
      );
      return Array.isArray(res) ? res : res.result || [];
    } catch {
      return [];
    }
  },

  async getPaginatedTransfers(
    params: Partial<TransferQuery>,
  ): Promise<PaginatedDataRes<PatientTransfer>> {
    const { data } = await apiClient.get("/transfers", { params });
    return data;
  },

  async getTransferById(id: string): Promise<PatientTransfer> {
    return unwrapApiResponse<PatientTransfer>(
      apiClient.get(`/transfers/${id}`),
    );
  },

  async createTransfer(
    input: Partial<PatientTransfer>,
  ): Promise<PatientTransfer> {
    return unwrapApiResponse<PatientTransfer>(
      apiClient.post("/transfers", input),
    );
  },

  async updateTransfer(
    id: string,
    input: Partial<PatientTransfer>,
  ): Promise<PatientTransfer> {
    return unwrapApiResponse<PatientTransfer>(
      apiClient.patch(`/transfers/${id}`, input),
    );
  },

  async updateStatus(
    id: string,
    status: PatientTransferStatus,
    notes?: string,
    destinationLocationId?: string,
  ): Promise<PatientTransfer> {
    return unwrapApiResponse<PatientTransfer>(
      apiClient.patch(`/transfers/${id}/status`, {
        status,
        notes,
        destinationLocationId,
      }),
    );
  },

  async deleteTransfer(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse<{ success: boolean }>(
      apiClient.delete(`/transfers/${id}`),
    );
  },
};

export const TenantConnectionApi = {
  async getPaginatedConnections(
    params: Partial<ConnectionQuery>,
  ): Promise<PaginatedDataRes<TenantConnection>> {
    const { data } = await apiClient.get("/tenant-connections", { params });
    return data;
  },
  async getPaginatedTenantWithoutConnections(
    params: Partial<ConnectionQuery>,
  ): Promise<PaginatedDataRes<TenantConnection>> {
    const { data } = await apiClient.get(
      "/tenant-connections/without/connection",
      { params },
    );
    return data;
  },

  async getAcceptedConnections(): Promise<TenantConnection[]> {
    return unwrapApiResponse<TenantConnection[]>(
      apiClient.get("/tenant-connections/accepted"),
    );
  },

  async getAvailableDirectory(
    search?: string,
  ): Promise<AvailableTenantDirectoryItem[]> {
    return unwrapApiResponse<AvailableTenantDirectoryItem[]>(
      apiClient.get("/tenant-connections/directory", { params: { search } }),
    );
  },

  async getConnectionById(id: string): Promise<TenantConnection> {
    return unwrapApiResponse<TenantConnection>(
      apiClient.get(`/tenant-connections/${id}`),
    );
  },

  async sendConnectionRequest(input: {
    receiverTenantId?: string;
    receiverTenantSlug?: string;
    notes?: string;
  }): Promise<TenantConnection> {
    return unwrapApiResponse<TenantConnection>(
      apiClient.post("/tenant-connections/request", input),
    );
  },

  async respondToConnection(
    id: string,
    action: "accept" | "reject" | "disconnect",
    notes?: string,
  ): Promise<TenantConnection> {
    return unwrapApiResponse<TenantConnection>(
      apiClient.patch(`/tenant-connections/${id}/respond`, { action, notes }),
    );
  },

  async deleteConnection(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse<{ success: boolean }>(
      apiClient.delete(`/tenant-connections/${id}`),
    );
  },
};
