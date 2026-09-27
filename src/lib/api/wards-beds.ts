import { WardQuery } from "@/hooks";
import { PaginatedDataRes } from "@/interface/http";
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "./queryBuilder";

export interface Ward {
  id: string;
  locationId: string;
  location?: { id: string; name: string };
  code: string;
  name: string;
  wardType?: string;
  capacity: number;
  isActive: boolean;
  rooms?: Room[];
  beds?: Bed[];
}

export interface Room {
  id: string;
  wardId: string;
  ward?: { id: string; name: string; code: string };
  code: string;
  name?: string;
  roomType?: string;
  isActive: boolean;
  beds?: Bed[];
}

export interface Bed {
  id: string;
  wardId: string;
  ward?: {
    id: string;
    name: string;
    code: string;
    location?: { id: string; name: string };
  };
  roomId?: string | null;
  room?: {
    id: string;
    code: string;
    name?: string;
    ward?: {
      id: string;
      name: string;
      code: string;
      location?: { id: string; name: string };
    };
  };
  code: string;
  name?: string;
  bedType?: string;
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE" | "RESERVED";
  occupancies?: Array<{
    patient?: {
      id: string;
      firstName: string;
      lastName: string;
      medicalRecordNo: string;
    };
  }>;
}

export const WardsBedsApi = {
  async getWards(params?: {
    locationId?: string;
    wardType?: string;
    isActive?: boolean;
  }): Promise<Ward[]> {
    try {
      return await unwrapApiResponse<Ward[]>(
        apiClient.get("/wards", { params }),
      );
    } catch {
      return [];
    }
  },
  async getPaginatedWards(params: any): Promise<PaginatedDataRes<Ward>> {
    const queryString = buildQueryString(params);
    const data = await apiClient.get(`/wards${queryString}`);
    return data.data;
  },

  async createWard(input: {
    locationId: string;

    name: string;
    wardType?: string;
    capacity?: number;
  }): Promise<Ward> {
    return unwrapApiResponse<Ward>(apiClient.post("/wards", input));
  },

  async updateWard(id: string, input: Partial<Ward>): Promise<Ward> {
    return unwrapApiResponse<Ward>(apiClient.patch(`/wards/${id}`, input));
  },

  async deleteWard(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/wards/${id}`));
  },

  async getRooms(params?: {
    wardId?: string;
    roomType?: string;
  }): Promise<Room[]> {
    try {
      return await unwrapApiResponse<Room[]>(
        apiClient.get("/rooms", { params }),
      );
    } catch {
      return [];
    }
  },

  async createRoom(input: {
    wardId: string;

    name: string;
    roomType?: string;
  }): Promise<Room> {
    return unwrapApiResponse<Room>(apiClient.post("/rooms", input));
  },

  async updateRoom(id: string, input: Partial<Room>): Promise<Room> {
    return unwrapApiResponse<Room>(apiClient.patch(`/rooms/${id}`, input));
  },

  async deleteRoom(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/rooms/${id}`));
  },

  async getBeds(params?: {
    roomId?: string;
    wardId?: string;
    status?: string;
    bedType?: string;
  }): Promise<Bed[]> {
    try {
      return await unwrapApiResponse<Bed[]>(apiClient.get("/beds", { params }));
    } catch {
      return [];
    }
  },

  async createBed(input: {
    wardId: string;
    roomId?: string;

    name: string;
    bedType?: string;
    status?: string;
  }): Promise<Bed> {
    return unwrapApiResponse<Bed>(apiClient.post("/beds", input));
  },

  async updateBed(id: string, input: Partial<Bed>): Promise<Bed> {
    return unwrapApiResponse<Bed>(apiClient.patch(`/beds/${id}`, input));
  },

  async deleteBed(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/beds/${id}`));
  },
};
