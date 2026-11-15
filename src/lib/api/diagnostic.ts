import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface LabOrderItem {
  id: string;
  orderId?: string;
  patient: string;
  patientId?: string;
  mrn: string;
  test: string;
  testCode?: string;
  doctor: string;
  specimen: string;
  ordered: string;
  status: "PENDING" | "COLLECTED" | "IN_PROGRESS" | "COMPLETED";
  result?: string;
  resultValue?: string;
  unit?: string;
  referenceRange?: string;
  reportedAt?: string;
}

export interface RadiologyOrderItem {
  id: string;
  orderId?: string;
  patient: string;
  patientId?: string;
  mrn: string;
  modality: string;
  doctor: string;
  indication: string;
  status: "PENDING" | "PENDING_IMAGING" | "COMPLETED";
  resultSummary?: string;
  reportUrl?: string;
  reportedAt?: string;
  ordered: string;
}

export interface DiagnosticCatalogItem {
  id: string;
  code: string;
  name: string;
  category?: string;
  specimenType?: string;
  modality?: string;
  price?: number;
}

export interface EnterLabResultsInput {
  orderId: string;
  itemId?: string;
  result?: string;
  resultValue?: string;
  unit?: string;
  referenceRange?: string;
  clinicalNotes?: string;
  parameter1?: string;
  parameter2?: string;
  parameter3?: string;
}

export interface UploadRadiologyScanInput {
  orderId: string;
  itemId?: string;
  resultSummary?: string;
  reportUrl?: string;
  reportNotes?: string;
  fileUrl?: string;
}

export interface CreateLabOrderInput {
  encounterId: string;
  locationId?: string;
  notes?: string;
  testCatalogIds: string[];
}

export interface CreateRadiologyOrderInput {
  encounterId: string;
  locationId?: string;
  notes?: string;
  testCatalogIds: string[];
}

export interface CreateLabCatalogInput {
  code: string;
  name: string;
  category?: string;
  specimenType?: string;
  price?: number;
  turnaroundTimeMinutes?: number;
}

export interface CreateRadiologyCatalogInput {
  code: string;
  name: string;
  modality?: string;
  description?: string;
  price?: number;
}

export interface DiagnosticWorklistParams {
  search?: string;
  status?: string;
  encounterId?: string;
  patientId?: string;
  tenantId?: string;
}

export const DiagnosticApi = {
  async getLabWorklist(params?: string | DiagnosticWorklistParams): Promise<LabOrderItem[]> {
    const queryParams = typeof params === "string" ? { tenantId: params } : params;
    return unwrapApiResponse<LabOrderItem[]>(
      apiClient.get("/diagnostics/lab/worklist", { params: queryParams }),
    );
  },

  async getRadiologyWorklist(params?: string | DiagnosticWorklistParams): Promise<RadiologyOrderItem[]> {
    const queryParams = typeof params === "string" ? { tenantId: params } : params;
    return unwrapApiResponse<RadiologyOrderItem[]>(
      apiClient.get("/diagnostics/radiology/worklist", { params: queryParams }),
    );
  },

  async getLabCatalogs(tenantId?: string): Promise<DiagnosticCatalogItem[]> {
    return unwrapApiResponse<DiagnosticCatalogItem[]>(
      apiClient.get("/diagnostics/lab/catalogs", { params: { tenantId } }),
    );
  },

  async createLabCatalog(input: CreateLabCatalogInput): Promise<DiagnosticCatalogItem> {
    return unwrapApiResponse<DiagnosticCatalogItem>(
      apiClient.post("/diagnostics/lab/catalogs", input),
    );
  },

  async getRadiologyCatalogs(tenantId?: string): Promise<DiagnosticCatalogItem[]> {
    return unwrapApiResponse<DiagnosticCatalogItem[]>(
      apiClient.get("/diagnostics/radiology/catalogs", { params: { tenantId } }),
    );
  },

  async createRadiologyCatalog(input: CreateRadiologyCatalogInput): Promise<DiagnosticCatalogItem> {
    return unwrapApiResponse<DiagnosticCatalogItem>(
      apiClient.post("/diagnostics/radiology/catalogs", input),
    );
  },

  async createLabOrder(input: CreateLabOrderInput): Promise<any> {
    return unwrapApiResponse(
      apiClient.post("/diagnostics/lab/orders", input),
    );
  },

  async createRadiologyOrder(input: CreateRadiologyOrderInput): Promise<any> {
    return unwrapApiResponse(
      apiClient.post("/diagnostics/radiology/orders", input),
    );
  },

  async enterLabResults(input: EnterLabResultsInput): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.post(`/diagnostics/lab/${input.orderId}/results`, input));
  },

  async updateLabItemStatus(itemId: string, status: string): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.patch(`/diagnostics/lab/${itemId}/status`, { status }));
  },

  async uploadRadiologyScan(input: UploadRadiologyScanInput): Promise<{ success: boolean }> {
    const payload = {
      ...input,
      reportUrl: input.reportUrl || input.fileUrl,
    };
    return unwrapApiResponse(apiClient.post(`/diagnostics/radiology/${input.orderId}/report`, payload));
  },

  async updateRadiologyItemStatus(itemId: string, status: string): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.patch(`/diagnostics/radiology/${itemId}/status`, { status }));
  },
};


