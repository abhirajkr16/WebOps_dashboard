import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../../core/services/api.service';
import { ApiResponse } from '../../../shared/models/api-response.model';
import {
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

  getActivity(): Observable<ApiResponse<DashboardActivity[]>> {
    return this.api.get<ApiResponse<DashboardActivity[]>>(
      `${this.endpoint}/activity`,
    );
  }
}