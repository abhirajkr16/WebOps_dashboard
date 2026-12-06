import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import {
  ApiMessageResponse,
  ApiResponse,
  PaginatedApiResponse,
} from '../../../shared/models/api-response.model';
import {
  Page,
  CreatePageDto,
  UpdatePageDto,
} from '../../../shared/models/page.model';

@Injectable({
  providedIn: 'root',
})
export class PagesService {
  private readonly endpoint = '/pages';

  constructor(private api: ApiService) {}

  getAllPages(): Observable<PaginatedApiResponse<Page[]>> {
    return this.api.get<PaginatedApiResponse<Page[]>>(this.endpoint);
  }

  getPageById(id: string): Observable<ApiResponse<Page>> {
    return this.api.get<ApiResponse<Page>>(`${this.endpoint}/${id}`);
  }

  createPage(data: CreatePageDto): Observable<ApiResponse<Page>> {
    return this.api.post<ApiResponse<Page>>(this.endpoint, data);
  }

  updatePage(
    id: string,
    data: UpdatePageDto,
  ): Observable<ApiResponse<Page>> {
    return this.api.patch<ApiResponse<Page>>(`${this.endpoint}/${id}`, data);
  }

  deletePage(id: string): Observable<ApiMessageResponse> {
    return this.api.delete<ApiMessageResponse>(`${this.endpoint}/${id}`);
  }
}