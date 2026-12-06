import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import {
  AnalyticsDistribution,
  AnalyticsOverview,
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
}
