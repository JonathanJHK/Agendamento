import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  Service,
  ServiceEdit,
  ServicePayload,
  TypeService,
} from '../../core/model/service.model';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ServicesService {
  #http = inject(HttpClient);

  constructor() {}

  getTypeServicesByCountry(country: string): Observable<TypeService[]> {
    const params = new HttpParams().set('country', country);
    return this.#http.get<TypeService[]>(
      `${environment.servicegooUrl}/service-type/organization`,
      { params }
    );
  }

  getServicesByCountry(
    country: string,
    page: number,
    size: number
  ): Observable<{ services: ServicePayload[]; totalElements: number }> {
    const params = new HttpParams()
      .set('country', country)
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(`${environment.servicegooUrl}/services/organization`, {
        params,
      })
      .pipe(
        map((response: any) => ({
          services: response.content as ServicePayload[],
          totalElements: response.totalElements,
        }))
      );
  }

  getServiceByProfessional(
    professionalId: string,
    page: number,
    size: number,
    sortField: string,
    sortDirection: string
  ): Observable<{ services: ServicePayload[]; totalElements: number }> {
    const params = new HttpParams()
      .set('staffId', professionalId)
      .set('sortField', sortField || 'name')
      .set('sortDirection', sortDirection || 'asc')
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(`${environment.servicegooUrl}/services/staff`, { params })
      .pipe(
        map((response: any) => ({
          services: response.content as ServicePayload[],
          totalElements: response.totalElements,
        }))
      );
  }

  updateServiceById(id: string, service: ServiceEdit) {
    return this.#http.put<ServicePayload>(
      `${environment.servicegooUrl}/services/${id}`,
      service
    );
  }

  saveService(service: Service): Observable<Service> {
    return this.#http.post<Service>(
      `${environment.servicegooUrl}/services`,
      service
    );
  }

  deleteServiceById(id: string, service: ServiceEdit) {
    // Muda o status do serviço para inativo - TODO
    const service_formated : ServiceEdit = {
      name: service.name,
      description: service.description,
      time: service.time,
      unitPrice: service.unitPrice,
      tax: service.tax,
      specialtyId: service.specialtyId,
      active: false,
      atHome: service.atHome,
      onSite: service.onSite,
      online: service.online
    }

    return this.#http.put(`${environment.servicegooUrl}/services/${id}`, service_formated);
  }
}
