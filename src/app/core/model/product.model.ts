export interface TypeProduct {
  id: string;
  name: string;
  active: boolean;
  languageId: string;
  country: string;
  organizationId: string;
  staffId: string;
}

export interface Product {
  id?: string;
  name: string;
  photo: string;
  description: string;
  codeLegacy: string;
  price: number;
  productTypeId: string;
  active: boolean;
  tax: number;
  staffId: string;
  country: string;
  organizationId: string;
}

export interface ProductPayload {
  id?: string;
  name: string;
  photo: string;
  description: string;
  codeLegacy: string;
  price: number;
  productTypeId: string;
  productTypeName: string;
  active: boolean;
  tax: number;
  staffId: string;
  country: string;
  organizationId: string;
}

export interface ProductEdit {
  name: string;
  photo: string | null;
  description: string | null;
  price: number;
  productTypeId: string;
  active: boolean;
}
