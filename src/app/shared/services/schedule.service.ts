import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Schedule } from '../../core/model/schedule.model';

@Injectable({
  providedIn: 'root',
})
export class ScheduleService {
  #http = inject(HttpClient);

  constructor() {}

  getSchedulesByProfessional(staffId: string): Observable<Schedule[]> {
    const params = new HttpParams().set('staff', staffId);
    return this.#http.get<Schedule[]>(
      `${environment.organizationgooUrl}/staff-plan-work/filter/staff`,
      { params }
    );
  }

  createSchedule(schedule: Schedule): Observable<Schedule> {
    return this.#http.post<Schedule>(
      `${environment.organizationgooUrl}/staff-plan-work`,
      schedule
    );
  }

  updateSchedule(schedule: Schedule): Observable<Schedule> {
    return this.#http.put<Schedule>(
      `${environment.organizationgooUrl}/staff-plan-work`,
      schedule
    );
  }
}
