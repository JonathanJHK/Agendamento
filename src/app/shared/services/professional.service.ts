import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Gender } from '../../core/model/gender.model';
import {
  ProfessionalCreate,
  ProfessionalFullDataPayload,
  ProfessionalResponse,
  ProfessionalType,
  ProfessionalUpdate,
  ProfessionalUserType,
} from '../../core/model/professional.model';
import { DocumentTypePersonPayload } from '../interfaces/document-type.interface';

@Injectable({
  providedIn: 'root',
})
export class ProfessionalService {
  #http = inject(HttpClient);
  constructor() {}

  getProfessionals(
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ): Observable<ProfessionalResponse> {
    const params = new HttpParams()
      .set('sortField', sortField || 'createDate')
      .set('sortDirection', sortDirection || 'desc')
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(`${environment.organizationgooUrl}/staff/page/organization`, {
        params,
      })
      .pipe(
        map((response: any) => ({
          professionals: response.content as ProfessionalFullDataPayload[],
          totalElements: response.totalElements,
        }))
      );
  }

  getProfessionalsByStatusApproval(
    status: string,
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ): Observable<ProfessionalResponse> {
    const params = new HttpParams()
      .set('status', status)
      .set('sortField', sortField || 'createDate')
      .set('sortDirection', sortDirection || 'desc')
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(`${environment.organizationgooUrl}/staff/page/status`, {
        params,
      })
      .pipe(
        map((response: any) => ({
          professionals: response.content as ProfessionalFullDataPayload[],
          totalElements: response.totalElements,
        }))
      );
  }

  getProfessionalById(id: string): Observable<ProfessionalFullDataPayload> {
    const params = new HttpParams().set('id', id);
    return this.#http.get<ProfessionalFullDataPayload>(
      `${environment.organizationgooUrl}/staff`,
      { params }
    );
  }

  getDocumentTypes() : Observable<DocumentTypePersonPayload[]> {
    const params = new HttpParams().set('countryName', 'Brasil');
    return this.#http.get<DocumentTypePersonPayload[]>(
      `${environment.organizationgooUrl}/document-type/person`,
      { params }
    );
  }

  getProfessionalTypeIdsByOrganization() : Observable<string[]> {
    return this.#http.get<string[]>(
      `${environment.shoppinggooUrl}/organization-security/${environment.organizationId}/staff-types`
    );
  }

  getUserTypeProfessional() : Observable<ProfessionalUserType[]> {
    const params = new HttpParams()
      .set('country', 'Brasil')
      .set('customer', false);
    return this.#http.get<ProfessionalUserType[]>(
      `${environment.shoppinggooUrl}/global/user-type/type`,
      { params }
    );
  }

  getProfessionalsRoleId() : Observable<any> {
    const params = new HttpParams().set(
      'organizationId',
      environment.organizationId
    );
    return this.#http.get<any>(
      `${environment.shoppinggooUrl}/organization-security/staff-role-id`,
      { params, responseType: 'text' as 'json' }
    );
  }

  getProfessionalsType() : Observable<ProfessionalType[]> {
    const params = new HttpParams().set('country', 'Brasil');
    return this.#http.get<ProfessionalType[]>(
      `${environment.organizationgooUrl}/staff-type/filter/country`,
      { params }
    );
  }

  getGenders() : Observable<Gender[]> {
    const params = new HttpParams()
      .set('languageId', environment.languageId)
      .set('organizationId', environment.organizationId);
    return this.#http.get<Gender[]>(
      `${environment.organizationgooUrl}/gender/by-language-and-organization`,
      { params }
    );
  }

  updateStatusAuthorizedProfessional(
    professional: ProfessionalFullDataPayload,
    authorized: boolean
  ) : Observable<any> {
    return this.#http.patch<any>(
      `${environment.organizationgooUrl}/staff/authorized/${professional.id}/${authorized}`,
      null,
      { responseType: 'text' as 'json' }
    );
  }

  updateProfessional(professional: ProfessionalUpdate) : Observable<any> {
    return this.#http.put<any>(
      `${environment.organizationgooUrl}/staff`,
      professional
    );
  }

  saveProfessional(professional: ProfessionalCreate) : Observable<any> {
    return this.#http.post<any>(
      `${environment.shoppinggooUrl}/auth/authenticate-new-account-staff`,
      professional
    );
  }

  deleteProfessionalById(id: string) : Observable<any> {
    return this.#http.delete<any>(
      `${environment.organizationgooUrl}/staff/${id}`,
      { responseType: 'text' as 'json' }
    );
  }
}
