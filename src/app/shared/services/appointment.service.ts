import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Appointment,
  AppointmentsPayload,
} from '../../core/model/appointments.model';

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  #http = inject(HttpClient);

  constructor() {}

  getAppointmentsAfterNowByProfessionalId(
    staffId: string
  ): Observable<Appointment[]> {
    const params = new HttpParams().set('staffId', staffId || '');
    return this.#http
      .get<any>(`${environment.shoppinggooUrl}/schedule/after-now`, {
        params,
      })
      .pipe(map((appointments) => appointments.slice(0, 6)));
  }

  getAppointmentsAfterNow(
    staffId: string,
    page: number,
    size: number,
    status?: string,
    sortField?: string,
    sortDirection?: string
  ): Observable<AppointmentsPayload> {
    const params = new HttpParams()
      .set('staffId', staffId || '')
      .set('status', status || '')
      .set('page', page)
      .set('size', size)
      .set('sortField', sortField || '')
      .set('sortDirection', sortDirection || '');

    return this.#http
      .get<any>(`${environment.shoppinggooUrl}/schedule/after-now/page`, {
        params,
      })
      .pipe(
        map((response: any) => ({
          appointments: response.content as Appointment[],
          totalElements: response.totalElements,
        }))
      );
  }

  getAppointmentsByProfessionalIdAndStatus(
    staffId: string,
    statusName: string,
    page: number,
    size: number
  ): Observable<AppointmentsPayload> {
    const params = new HttpParams()
      .set('statusName', statusName || '')
      .set('page', page)
      .set('size', size)
      .set('staffId', staffId || '');
    return this.#http
      .get<any>(`${environment.shoppinggooUrl}/schedule/filter/staff/status`, {
        params,
      })
      .pipe(
        map((response: any) => ({
          appointments: response.content as Appointment[],
          totalElements: response.totalElements,
        }))
      );
  }
}
