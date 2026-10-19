import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface BedOccupancy {
  id: string;
  bedId: string;
  patientId: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    medicalRecordNo: string;
    otherNames?: string | null;
    gender?: string | null;
    phone?: string | null;
    dateOfBirth?: string | null;
  } | null;
  bed?: {
    id: string;
    code: string;
    name?: string | null;
    bedType?: string | null;
    status: string;
    wardId?: string | null;
    ward?: {
      id: string;
      code?: string;
      name: string;
      wardType?: string | null;
      locationId: string;
      location?: {
        id: string;
        name: string;
      };
    };
    roomId?: string | null;
    room?: {
      id: string;
      code: string;
      name?: string | null;
      wardId?: string;
      ward?: {
        id: string;
        name: string;
        locationId?: string;
        location?: {
          id: string;
          name: string;
        };
      };
    };
  } | null;
  admissionId?: string | null;
  encounterId?: string | null;
  checkInAt?: string;
  checkInDate?: string;
  checkOutAt?: string | null;
  checkOutDate?: string | null;
  expectedCheckOutAt?: string | null;
  status: "OCCUPIED" | "CHECKED_OUT" | "TRANSFERRED" | "CANCELLED";
  notes?: string | null;
  dischargeNote?: string | null;
  transferReason?: string | null;
  checkedInBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  checkedOutBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BedOccupancyStats {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  maintenanceBeds: number;
  reservedBeds: number;
  occupancyRate: number;
  byWard: Array<{
    wardId: string;
    wardName: string;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    occupancyRate: number;
  }>;
}

export interface CheckInBedInput {
  bedId: string;
  patientId: string;
  admissionId?: string;
  notes?: string;
}

export interface CheckOutBedInput {
  occupancyId: string;
  notes?: string;
}

export interface TransferBedInput {
  occupancyId: string;
  targetBedId: string;
  notes?: string;
}

export interface BedOccupancyHistoryFilterParams {
  page?: number;
  limit?: number;
  locationId?: string;
  wardId?: string;
  roomId?: string;
  bedId?: string;
  patientId?: string;
  status?: "OCCUPIED" | "CHECKED_OUT" | "TRANSFERRED" | "CANCELLED" | "ALL";
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface PaginatedBedOccupancyHistory {
  result: BedOccupancy[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const BedOccupancyApi = {
  async getOccupancyStats(): Promise<BedOccupancyStats> {
    try {
      return await unwrapApiResponse<BedOccupancyStats>(
        apiClient.get("/bed-occupancies/stats"),
      );
    } catch {
      return {
        totalBeds: 0,
        occupiedBeds: 0,
        availableBeds: 0,
        maintenanceBeds: 0,
        reservedBeds: 0,
        occupancyRate: 0,
        byWard: [],
      };
    }
  },

  async getActiveOccupancies(): Promise<BedOccupancy[]> {
    try {
      return await unwrapApiResponse<BedOccupancy[]>(
        apiClient.get("/bed-occupancies/active"),
      );
    } catch {
      return [];
    }
  },

  async getOccupancyHistory(
    params?: BedOccupancyHistoryFilterParams,
  ): Promise<PaginatedBedOccupancyHistory> {
    const queryParams: Record<string, any> = {};
    if (params) {
      if (params.page) queryParams.page = params.page;
      if (params.limit) queryParams.limit = params.limit;
      if (
        params.locationId &&
        params.locationId !== "ALL" &&
        params.locationId !== "all"
      ) {
        queryParams.locationId = params.locationId;
      }
      if (params.wardId && params.wardId !== "ALL" && params.wardId !== "all") {
        queryParams.wardId = params.wardId;
      }
      if (params.roomId && params.roomId !== "ALL" && params.roomId !== "all") {
        queryParams.roomId = params.roomId;
      }
      if (params.bedId) queryParams.bedId = params.bedId;
      if (params.patientId) queryParams.patientId = params.patientId;
      if (params.status && params.status !== "ALL")
        queryParams.status = params.status;
      if (params.search) queryParams.search = params.search;
      if (params.startDate) queryParams.startDate = params.startDate;
      if (params.endDate) queryParams.endDate = params.endDate;
    }
    return await unwrapApiResponse<PaginatedBedOccupancyHistory>(
      apiClient.get("/bed-occupancies/history", { params: queryParams }),
    );
  },

  async getAvailableBeds(params?: {
    wardId?: string;
    bedType?: string;
  }): Promise<any[]> {
    try {
      return await unwrapApiResponse<any[]>(
        apiClient.get("/bed-occupancies/available-beds", { params }),
      );
    } catch {
      return [];
    }
  },

  async checkIn(input: CheckInBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(
      apiClient.post("/bed-occupancies/check-in", input),
    );
  },

  async checkOut(input: CheckOutBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(
      apiClient.post("/bed-occupancies/check-out", input),
    );
  },

  async transferBed(input: TransferBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(
      apiClient.post("/bed-occupancies/transfer", input),
    );
  },

  async getBedHistory(
    bedId: string,
    page = 1,
    limit = 20,
  ): Promise<{ bed?: any; history: PaginatedBedOccupancyHistory }> {
    return await unwrapApiResponse<{
      bed?: any;
      history: PaginatedBedOccupancyHistory;
    }>(
      apiClient.get(`/bed-occupancies/history/bed/${bedId}`, {
        params: { page, limit },
      }),
    );
  },
};
