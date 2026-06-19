import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Customer, CustomerResponse } from '../../core/model/customer.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  #http = inject(HttpClient);

  constructor() {}

  getCustomers(
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ): Observable<CustomerResponse> {
    const params = new HttpParams()
      .set('sortField', sortField || 'createDate')
      .set('sortDirection', sortDirection || 'desc')
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(
        `${environment.organizationgooUrl}/customer/page/organization`,
        {
          params,
        }
      )
      .pipe(
        map((response: any) => ({
          customers: response.content as Customer[],
          totalElements: response.totalElements,
        }))
      );
  }

  getCustomerById(id: string): Observable<Customer> {
    const params = new HttpParams().set('idCostumer', id);
    return this.#http.get<Customer>(
      `${environment.organizationgooUrl}/customer`,
      { params }
    );
  }
}
