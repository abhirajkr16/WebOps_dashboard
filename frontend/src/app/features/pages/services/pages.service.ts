
import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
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
  PagesQuery,
} from '../../../shared/models/page.model';

@Injectable({
  providedIn: 'root',
})
export class PagesService {
  private readonly endpoint = '/pages';

  constructor(private api: ApiService) {}

  getAllPages(query: PagesQuery): Observable<PaginatedApiResponse<Page[]>> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('limit', query.limit)
      .set('sortBy', query.sortBy)
      .set('sortOrder', query.sortOrder);

    if (query.q) {
      params = params.set('q', query.q);
    }

    if (query.status) {
      params = params.set('status', query.status);
    }

    if (query.category) {
      params = params.set('category', query.category);
    }

    if (query.priority) {
      params = params.set('priority', query.priority);
    }

    return this.api.get<PaginatedApiResponse<Page[]>>(
      this.endpoint,
      params,
    );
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
