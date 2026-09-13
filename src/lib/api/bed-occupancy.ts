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
  };
  bed?: {
    id: string;
    code: string;
    name?: string;
    bedType?: string;
    status: string;
    room?: {
      id: string;
      code: string;
      name?: string;
      ward?: {
        id: string;
        name: string;
      };
    };
  };
  admissionId?: string;
  checkInDate: string;
  checkOutDate?: string;
  status: "OCCUPIED" | "CHECKED_OUT" | "TRANSFERRED" | "CANCELLED";
  notes?: string;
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

export const BedOccupancyApi = {
  async getOccupancyStats(): Promise<BedOccupancyStats> {
    try {
      return await unwrapApiResponse<BedOccupancyStats>(apiClient.get("/bed-occupancies/stats"));
    } catch {
      return {
        totalBeds: 50,
        occupiedBeds: 28,
        availableBeds: 18,
        maintenanceBeds: 3,
        reservedBeds: 1,
        occupancyRate: 56,
        byWard: [],
      };
    }
  },

  async getActiveOccupancies(): Promise<BedOccupancy[]> {
    try {
      return await unwrapApiResponse<BedOccupancy[]>(apiClient.get("/bed-occupancies/active"));
    } catch {
      return [];
    }
  },

  async getAvailableBeds(params?: { wardId?: string; bedType?: string }): Promise<any[]> {
    try {
      return await unwrapApiResponse<any[]>(apiClient.get("/bed-occupancies/available-beds", { params }));
    } catch {
      return [];
    }
  },

  async checkIn(input: CheckInBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(apiClient.post("/bed-occupancies/check-in", input));
  },

  async checkOut(input: CheckOutBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(apiClient.post("/bed-occupancies/check-out", input));
  },

  async transferBed(input: TransferBedInput): Promise<BedOccupancy> {
    return unwrapApiResponse<BedOccupancy>(apiClient.post("/bed-occupancies/transfer", input));
  },

  async getBedHistory(bedId: string): Promise<BedOccupancy[]> {
    try {
      return await unwrapApiResponse<BedOccupancy[]>(apiClient.get(`/bed-occupancies/bed/${bedId}/history`));
    } catch {
      return [];
    }
  },
};
