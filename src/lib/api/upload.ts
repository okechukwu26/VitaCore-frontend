import { apiClient, unwrapApiResponse } from "./client";

export interface UploadedImage {
  url: string;
  key?: string;
  provider?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
}

export function uploadImage(file: File): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append("image", file);

  return unwrapApiResponse<UploadedImage>(
    apiClient.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );
}
