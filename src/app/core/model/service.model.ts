export interface TypeService {
  id: string;
  name: string;
  active: boolean;
  languageId: string;
  country: string;
  organizationId: string;
}

export interface Service {
  id?: string;
  name: string;
  time: string;
  unitPrice: number;
  description: string;
  serviceTypeId: string;
  tax: number;
  specialtyId: string;
  active: boolean;
  staffId: string;
  languageId: string | null;
  country: string;
  organizationId: string;
  atHome: boolean;
  onSite: boolean;
  online: boolean;
}

export interface ServicePayload {
  id?: string;
  name: string;
  time: string;
  unitPrice: number;
  description: string;
  serviceTypeId: string;
  serviceTypeName: string;
  tax: number;
  specialtyId: string;
  specialtyName: string;
  active: boolean;
  staffId: string;
  languageId: string | null;
  country: string;
  organizationId: string;
  atHome: boolean;
  onSite: boolean;
  online: boolean;
}

export interface ServiceEdit {
  name: string;
  description: string;
  time: string;
  unitPrice: number;
  tax: number;
  specialtyId: string;
  active: boolean;
  atHome: boolean;
  onSite: boolean;
  online: boolean;
}
