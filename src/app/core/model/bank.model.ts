export interface BankProfessional {
  id: string;                   // ID do profissional
  accountHolderName: string;    // Nome do titular da conta
  accountType: string;          // Tipo da conta
  bankName: string;             // Nome do banco
  accountNumber: string;        // Número da conta
  branchCode: string;           // Código da agência
  iban?: string;                // IBAN (opcional)
  swiftCode?: string;           // Código SWIFT (opcional)
  pixKey?: string;              // Chave Pix (opcional)
  pixType?: string;             // Tipo de chave Pix (opcional)
  active: boolean;              // Status ativo
}

export interface BankProfessionalPayload {
  id: string;                   // ID do profissional
  accountHolderName: string;    // Nome do titular da conta
  accountType: string;          // Tipo da conta
  bankName: string;             // Nome do banco
  accountNumber: string;        // Número da conta
  branchCode: string;           // Código da agência
  swiftCode?: string;           // Código SWIFT (opcional)
  active: boolean;              // Status ativo
}

export interface BankOrganization {
  id: string;                   // ID da organization
  accountHolderName: string;    // Nome do titular da conta
  accountType: string;          // Tipo da conta
  bankName: string;             // Nome do banco
  accountNumber: string;        // Número da conta
  branchCode: string;           // Código da agência
  iban?: string;                // IBAN (opcional)
  swiftCode?: string;           // Código SWIFT (opcional)
  pixKey?: string;              // Chave Pix (opcional)
  pixType?: string;             // Tipo de chave Pix (opcional)
  active: boolean;              // Status ativo
}

export interface BankOrganizationPayload {
  id: string;                   // ID da organization
  accountHolderName: string;    // Nome do titular da conta
  accountType: string;          // Tipo da conta
  bankName: string;             // Nome do banco
  accountNumber: string;        // Número da conta
  branchCode: string;           // Código da agência
  swiftCode?: string;           // Código SWIFT (opcional)
  active: boolean;              // Status ativo
}

export interface BankDetailsVerification {
  id: string;
  data: {
    priceRange: string;
    physicalProducts: boolean;
    businessType: string;
    personType: string;
    automaticTransfer: boolean;
    individualCodeCompany: string;
    companyName: string;
    address: string | null;
    cep: string;
    city: string;
    state: string;
    telephone: string;
    respName: string;
    respCpf: string;
    bank: string;
    bankAg: string;
    accountType: string;
    bankCc: string;
  };
  createdAt: string;
  subAccountId: string;
  paymentServiceId: string;
  responseBody: string;
}
