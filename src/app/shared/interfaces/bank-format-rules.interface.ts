export interface BankFormatRules {
  id: string;
  bank: string;
  rules: {
    agencyFormat: string;
    agencyHasDigit: boolean;
    accountFormat: string; // Ex.: "NNNN-NN" -> para customizar a máscara se necessário
    accountHasDigit: boolean;
  }
}
