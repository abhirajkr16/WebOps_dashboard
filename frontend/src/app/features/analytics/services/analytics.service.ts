import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import {
  AnalyticsDistribution,
  AnalyticsOverview,
  AnalyticsTrendItem,
  AnalyticsTrendRange,
} from '../../../shared/models/analytics.model';
import { ApiResponse } from '../../../shared/models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly endpoint = '/analytics';

  constructor(private api: ApiService) {}

  getOverview(): Observable<ApiResponse<AnalyticsOverview>> {
    return this.api.get<ApiResponse<AnalyticsOverview>>(
      `${this.endpoint}/overview`,
    );
  }

  getDistribution(): Observable<ApiResponse<AnalyticsDistribution>> {
    return this.api.get<ApiResponse<AnalyticsDistribution>>(
      `${this.endpoint}/distribution`,
    );
  }

  getTrends(
    range: AnalyticsTrendRange = '7d',
  ): Observable<ApiResponse<AnalyticsTrendItem[]>> {
    const timeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const params = new HttpParams()
      .set('range', range)
      .set('tz', timeZone);

    return this.api.get<ApiResponse<AnalyticsTrendItem[]>>(
      `${this.endpoint}/trends`,
      params,
    );
  }
}
