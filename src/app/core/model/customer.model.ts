import { Address } from './address.model';

export interface Customer {
  id: string;
  photo: string;
  photoLoading?: boolean;
  name: string;
  documentTypeName: string;
  document: string;
  homeAddress: Address;
  phone: string;
  cellPhone: string;
  email: string;
  nameBank: string | null;
  bankBranch: string | null;
  acountBank: string | null;
  verifyCode: string | null;
  organizationId: string;
  active: boolean;
  createDate: string;
  updateDate: string | null;
  cancelDate: string | null;
  createUserId: string | null;
  updateUserId: string | null;
  cancelUserId: string | null;
  country: string;
}

export interface CustomerResponse {
  customers: Customer[],
  totalElements: number,
}
