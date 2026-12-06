import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import { ApiResponse } from '../../../shared/models/api-response.model';
import {
  ActivityRange,
  DashboardActivity,
  DashboardSummary,
} from '../../../shared/models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly endpoint = '/dashboard';

  constructor(private api: ApiService) {}

  getSummary(): Observable<ApiResponse<DashboardSummary>> {
    return this.api.get<ApiResponse<DashboardSummary>>(
      `${this.endpoint}/summary`,
    );
  }

  getActivity(
    range: ActivityRange = '7d',
  ): Observable<ApiResponse<DashboardActivity[]>> {
    const timeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const params = new HttpParams()
      .set('range', range)
      .set('tz', timeZone);

    return this.api.get<ApiResponse<DashboardActivity[]>>(
      `${this.endpoint}/activity`,
      params,
    );
  }
}