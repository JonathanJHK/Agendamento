import { Address } from './address.model';

export interface ProfessionalResponse {
  professionals: ProfessionalFullDataPayload[],
  totalElements: number,
}

export interface Professional {
  name: string;
  email: string;
  password: string;
  repeatPassword: string;
  documentType: string;
  document: string;
  professionalDocument: string;
  staffType: string;
  gender: string;
  skills: string[];
  treatments: string[];
  tags?: string; // Opcional
  legalName?: string; // Opcional
  typesUserId?: string; // Opcional
  photoLogoType?: string; // Opcional
  photoProfile?: string; // Opcional
  phone: string;
  cellphone?: string; // Opcional
  organizationId?: string; // Opcional
  roleId?: string; // Opcional
  country?: string; // Opcional
  languageId?: string; // Opcional
  address: Address;
}

export interface ProfessionalFullDataPayload {
  id: string;
  photo: string;
  photoLoading?: boolean;
  name: string;
  description: string;
  gender: string;
  oficialNameInCountry: string;
  logo: string | null;
  documentTypeName: string;
  document: string;
  email: string;
  cellphone: string;
  phone: string;
  homePage: string | null;
  organizationFatherId: string | null;
  dateOfBirth: string | null;
  bloodType: string | null;
  staffStatusName: string | null;
  professionalDocument: string | null;
  address: Address;
  legalResponsible: null;
  createDate: string;
  updateDate: string | null;
  cancelDate: string | null;
  createUserId: string;
  updateUserId: string | null;
  cancelUserId: string | null;
  minimumCommuteHour: number | null;
  country: string;
  evaluation: number;
  atHome: boolean;
  onSite: boolean;
  online: boolean;
  authorized: boolean;
  authorizedDate: string | null;
  userAuthorized: string | null;
  staffType: {
    id: string;
    name: string;
    country: string;
  };
  locations: {
    id: string;
    name: string;
    points: {
      latitude: number;
      longitude: number;
    }[];
    hexagons: any[] | null;
    country: string | null;
    organizationId: string;
    createDate: string;
    createUserId: string | null;
    updateDate: string | null;
    updateUserId: string | null;
    cancelUserId: string | null;
    cancelDate: string | null;
    active: boolean;
    riskRegion: boolean;
    staffId: string;
  }[];
  treatments: string[];
  specialties: {
    id: string;
    name: string;
    description: string;
    main: boolean;
    treatments: string[];
    fatherSpecialtyId: string | null;
    country: string;
    staffTypeId: string;
  }[];
  tags: {
    id: string;
    name: string;
    country: string;
    active: boolean;
  }[];
}

export interface ProfessionalCreate {
  name: string;
  email: string;
  password: string;
  repeatPassword: string;
  documentType: string;
  document: string;
  description?: string;
  professionalDocument: string;
  staffType: string;
  gender: string;
  skills: string[];
  treatments: string[];
  tags?: string;
  legalName: string;
  typesUserId?: string[];
  photoLogoType: string;
  photoProfile: string;
  phone: string;
  cellphone?: string;
  organizationId?: string;
  roleId?: string;
  country?: string;
  languageId?: string;
  address: Address;
  dateOfBirth: string;
}

export interface ProfessionalUserType {
  id: string;
  name: string;
  country: string;
  company: boolean;
  customer: boolean;
}

export interface ProfessionalType {
  id: string;
  name: string;
  country: string;
}

export interface ProfessionalUpdate {
  id: string;
  photo?: string;
  name?: string;
  dateOfBirth?: string | null;
  description?: string;
  gender?: string;
  oficialNameInCountry?: string;
  logoTipo?: string | null;
  documentTypeName?: string;
  document?: string;
  email?: string;
  cellphone?: string;
  phone?: string;
  homePage?: string | null;
  organizationFatherId?: string | null;
  address?: Address;
  legalResponsible?: string | null;
  country?: string;
  staffTypeId: string;
  minimumCommuteHour?: number | null;
  atHome?: boolean;
  onSite?: boolean;
  online?: boolean;
  professionalDocument?: string | null;
  travelMode?: string | null;
}
