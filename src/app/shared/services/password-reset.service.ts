import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ResetPassword } from '../../core/model/reset-password.model';

@Injectable({
  providedIn: 'root',
})
export class PasswordResetService {
  #http = inject(HttpClient);

  constructor() {}

  requestResetPassword(email: string): Observable<any> {
    const params = new HttpParams().set('email', email);
    return this.#http.post(
      `${environment.shoppinggooUrl}/auth/forgot-password`,
      null,
      { params, responseType: 'text' as const }
    );
  }

  resetPassword(resetPassword: ResetPassword): Observable<any> {
    return this.#http.post(
      `${environment.shoppinggooUrl}/auth/change-password-token`,
      resetPassword,
      { responseType: 'text' as const }
    );
  }
}
