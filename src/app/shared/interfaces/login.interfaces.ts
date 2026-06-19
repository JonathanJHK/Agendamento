export interface LoginUser {
  email: string;
  password: string;
  languageId?: string;
}

export interface LoginSuccess {
  token: string;
}

export interface LoginError {
  code: number;
  message: string;
}

export type LoginResponse = LoginSuccess | LoginError;
