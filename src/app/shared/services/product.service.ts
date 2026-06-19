import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Product,
  ProductEdit,
  ProductPayload,
  TypeProduct,
} from '../../core/model/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  #http = inject(HttpClient);

  constructor() {}

  getTypeProductsByCountry(country: string) {
    const params = new HttpParams().set('country', country);
    return this.#http.get<TypeProduct[]>(
      `${environment.servicegooUrl}/product-type/organization`,
      { params }
    );
  }

  getProductByProfessional(
    professionalId: string,
    page: number,
    size: number,
    sortField: string,
    sortDirection: string
  ): Observable<{ products: ProductPayload[]; totalElements: number }> {
    const params = new HttpParams()
      .set('staffId', professionalId)
      .set('sortField', sortField || 'name')
      .set('sortDirection', sortDirection || 'asc')
      .set('page', page)
      .set('size', size);
    return this.#http
      .get<any>(`${environment.servicegooUrl}/product/staff`, { params })
      .pipe(
        map((response: any) => ({
          products: response.content as ProductPayload[],
          totalElements: response.totalElements,
        }))
      );
  }

  saveProduct(product: Product) {
    return this.#http.post(`${environment.servicegooUrl}/product`, product);
  }

  updateProductById(id: string, product: ProductEdit) {
    return this.#http.put<ProductPayload>(
      `${environment.servicegooUrl}/product/${id}`,
      product
    );
  }

    deleteProductById(id: string, product: ProductEdit) {
      // Muda o status do produto para inativo - TODO
      const product_formated : ProductEdit = {
        name: product.name,
        photo: product.photo || '',
        description: product.description || '',
        price: product.price,
        productTypeId: product.productTypeId,
        active: false
      }

      return this.#http.put(`${environment.servicegooUrl}/product/${id}`, product_formated);
    }
}
