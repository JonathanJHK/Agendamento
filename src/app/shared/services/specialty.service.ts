import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Specialty } from '../../core/model/specialty.model';

@Injectable({
  providedIn: 'root'
})
export class SpecialtyService {

  #http = inject(HttpClient);

  constructor() { }

  getSpecialtiesbyCountry(country : string) {
    const params = new HttpParams()
    .set('country', country);
    return this.#http.get<Specialty[]>(`${environment.organizationgooUrl}/specialties/country`, { params });
  }

  getSpecialtiesbyStaffTypeId(staffTypeIds: string[]) {
    return this.#http.post<Specialty[]>(
      `${environment.organizationgooUrl}/specialties/staffs-type`,
      {
        ids: staffTypeIds,
      }
    )
  }
}
