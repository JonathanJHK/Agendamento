export interface AdminFullDataPayload {
  id: string;
  name: string;
  documentType: string;
  document: string;
  types: Type[];
  photo: string;
  photoLoading?: boolean;
  email: string;
  phone: string;
  cellphone: string;
  password: string;
  organizationId: string | null;
  createDate: string | null;
  createUserType: string | null;
  createUserId: string | null;
  updateDate: string | null;
  updateUserType: string | null;
  updateUserId: string | null;
  cancelUserType: string | null;
  cancelUserId: string | null;
  cancelDate: string | null;
  role: Role;
  country: string;
}

export interface Type {
  id: string;
  name: string;
  country: string;
  company: boolean;
  customer: boolean;
}

export interface Role {
  id: string;
  name: string;
  country: string;
  permissos: Permisso[];
}

export interface Permisso {
  id: string;
  name: string;
  path: string;
  httpMethod: string;
  module: Module;
  permitAll: boolean;
  country: string;
}

export interface Module {
  id: string;
  name: string;
  basePath: string;
  country: string;
  microService: MicroService;
}

export interface MicroService {
  id: string;
  name: string;
  date: string;
  environment: string;
  pathPrincipal: string;
}
