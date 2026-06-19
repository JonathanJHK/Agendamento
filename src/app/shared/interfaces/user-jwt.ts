import { AdminFullDataPayload } from "../../core/model/admin.model";
import { ProfessionalFullDataPayload } from "../../core/model/professional.model";

export interface UserJwtPayload {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  country: string;
  authorities: string[];
  exp: number; // Timestamp de quando o token expira
  iat: number; // Timestamp de quando o token foi criado
  sub: string; // Entidade à quem o token pertence, normalmente o ID do usuário
  userFullData?: ProfessionalFullDataPayload | AdminFullDataPayload | null;
}
