import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  BankBalanceDetails,
  StaffBalance,
} from '../../core/model/bank-balance-details.mode';
import {
  BankDetailsVerification,
  BankOrganization,
  BankOrganizationPayload,
  BankProfessional,
  BankProfessionalPayload,
} from '../../core/model/bank.model';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  #http = inject(HttpClient);

  constructor() {}

  getBankProfessional(staffId: string): Observable<BankProfessional> {
    return this.#http.get<BankProfessional>(
      `${environment.shoppinggooUrl}/staff-bank/${staffId}`
    );
  }

  saveBankProfessional(
    bank: BankProfessionalPayload
  ): Observable<BankProfessional> {
    return this.#http.post<BankProfessional>(
      `${environment.shoppinggooUrl}/staff-bank`,
      bank
    );
  }

  getBankOrganization(organizationId: string): Observable<BankOrganization> {
    return this.#http.get<BankOrganization>(
      `${environment.shoppinggooUrl}/organization-bank/${organizationId}`
    );
  }

  saveBankOrganization(
    bank: BankOrganizationPayload
  ): Observable<BankOrganization> {
    return this.#http.post<BankOrganization>(
      `${environment.shoppinggooUrl}/organization-bank`,
      bank
    );
  }

  verifyBankProfessional(
    bank: BankProfessionalPayload
  ): Observable<BankDetailsVerification> {
    return this.#http.post<BankDetailsVerification>(
      `${environment.shoppinggooUrl}/payment-sub-account/verify-staff`,
      bank
    );
  }

  verifyBankOrganization(
    bank: BankOrganizationPayload
  ): Observable<BankDetailsVerification> {
    return this.#http.post<BankDetailsVerification>(
      `${environment.shoppinggooUrl}/payment-sub-account/verify-organization`,
      bank
    );
  }

  fetchSubAccountBalance(
    id: string,
    typeEntity: string
  ): Observable<BankBalanceDetails> {
    const params = new HttpParams().set('id', id).set('nameEntity', typeEntity);
    return this.#http.get<BankBalanceDetails>(
      `${environment.shoppinggooUrl}/payment-sub-account/sub-accounting-balance`,
      { params }
    );
  }

  fetchStaffBalance(id: string): Observable<StaffBalance> {
    return this.#http.get<StaffBalance>(
      `${environment.shoppinggooUrl}/order/balance-staff/${id}`
    );
  }

  withdrawBalance(
    id: string,
    typeEntity: string,
    amount: number
  ): Observable<any> {
    const params = new HttpParams()
      .set('id', id)
      .set('nameEntity', typeEntity)
      .set('amount', amount);
    return this.#http.get<any>(
      `${environment.shoppinggooUrl}/payment-sub-account/sub-account-withdrawal`,
      { params }
    );
  }
}
