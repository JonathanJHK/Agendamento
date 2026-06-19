import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  StatisticsAdminDataPayload,
  StatisticsProfessionalDataPayload,
} from '../../core/model/statistic.model';

@Injectable({
  providedIn: 'root',
})
export class StatisticService {
  #http = inject(HttpClient);

  constructor() {}

  getStatisticsProfessional(
    staffId: string
  ): Observable<StatisticsProfessionalDataPayload> {
    const params = new HttpParams()
      .set('staffId', staffId)
      .set('timeZone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    return this.#http.get<StatisticsProfessionalDataPayload>(
      `${environment.shoppinggooUrl}/staff-management/summary`,
      { params }
    );
  }

  getStatisticsOrganization(): Observable<StatisticsAdminDataPayload> {
    const params = new HttpParams()
      .set('organizationId', environment.organizationId)
      .set('timeZone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    return this.#http.get<StatisticsAdminDataPayload>(
      `${environment.shoppinggooUrl}/organization-management/summary`,
      { params }
    );
  }

  getCountProfessionalByOrganization() {
    const params = new HttpParams().set(
      'organizationId',
      environment.organizationId
    );
    return this.#http.get<number>(
      `${environment.organizationgooUrl}/staff/count-staff-by-organization-id`,
      { params }
    );
  }

  getCountDependentByOrganization() {
    const params = new HttpParams().set(
      'organizationId',
      environment.organizationId
    );
    return this.#http.get<number>(
      `${environment.organizationgooUrl}/dependent/count-dependent-by-organization-id`,
      { params }
    );
  }

  getCountScheduleAfterToday() {
    return this.#http.get<number>(
      `${environment.shoppinggooUrl}/shedule/appointments/count-schedule-after-today`
    );
  }

  getCountSchedulesForProfessional() {
    return this.#http.get<number>(
      `${environment.organizationgooUrl}/shedule/appointments/count-schedule-by-staff-after-today`
    );
  }
}
