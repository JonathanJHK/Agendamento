export interface ResetPassword {
  email: string;
  password: string;
  newPassword: string;
  tokenResetPassword: string;
  organizationId: string;
}
