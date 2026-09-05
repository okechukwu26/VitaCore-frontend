export interface PaginatedDataRes<T> {
  data: {
    total: number;
    totalInDb: number;
    totalPages: number;
    result: T[];
  };
  message: string;
  statusCode: number;
}

export interface AxiosError {
  response: {
    data: {
      message: string;
    };
  };
}
