export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
  }
  
  export interface PaginationMeta {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  }
  
  export interface PaginatedApiResponse<T> extends ApiResponse<T> {
    meta: PaginationMeta;
  }
  
  export interface ApiMessageResponse {
    success: boolean;
    message: string;
  }