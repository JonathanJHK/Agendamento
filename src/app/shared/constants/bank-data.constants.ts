import { BankFormatRules } from "../interfaces/bank-format-rules.interface";

export const BANK_DATA: BankFormatRules[] = [
  {
    id: '001',
    bank: 'Banco do Brasil',
    rules: {
      agencyFormat: '000-0',
      agencyHasDigit: true,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '033',
    bank: 'Banco Santander (Brasil) S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '104',
    bank: 'Caixa Econômica Federal',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0*-0',
      accountHasDigit: true
    },
  },
  {
    id: '237',
    bank: 'Banco Bradesco S.A.',
    rules: {
      agencyFormat: '0000-0',
      agencyHasDigit: true,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '341',
    bank: 'Itaú Unibanco S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '121',
    bank: 'Agibank',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000',
      accountHasDigit: false
    },
  },
  {
    id: '037',
    bank: 'Banpará',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '041',
    bank: 'Banrisul',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '756',
    bank: 'Sicoob',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '077',
    bank: 'Banco Inter S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '070',
    bank: 'BRB',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '085',
    bank: 'Via Credi/Civia Cooperativa',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '655',
    bank: 'Neon/Votorantim',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '260',
    bank: 'Nubank',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '290',
    bank: 'Pagseguro',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '212',
    bank: 'Banco Original S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '422',
    bank: 'Banco Safra S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '746',
    bank: 'Banco Modal S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '021',
    bank: 'Banestes',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '136',
    bank: 'Unicred',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '274',
    bank: 'Money Plus',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '389',
    bank: 'Banco Mercantil do Brasil S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '376',
    bank: 'JP Morgan',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '364',
    bank: 'Gerencianet Pagamentos do Brasil',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '336',
    bank: 'Banco C6 S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '218',
    bank: 'BS2',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '082',
    bank: 'Banco Topazio',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '099',
    bank: 'Uniprime',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '197',
    bank: 'Stone',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '633',
    bank: 'Rendimento',
    rules: {
      agencyFormat: '0000-0',
      agencyHasDigit: true,
      accountFormat: '0000000000',
      accountHasDigit: false
    },
  },
  {
    id: '707',
    bank: 'Banco Daycoval',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '004',
    bank: 'Banco do Nordeste',
    rules: {
      agencyFormat: '000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '745',
    bank: 'Banco Citibank S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000',
      accountHasDigit: false
    },
  },
  {
    id: '097',
    bank: 'Cooperativa Central de Credito Noroeste Brasileiro',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '084',
    bank: 'Uniprime Norte do Paraná',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '384',
    bank: 'Global SCM',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000000',
      accountHasDigit: false
    },
  },
  {
    id: '237',
    bank: 'Next',
    rules: {
      agencyFormat: '0000-0',
      agencyHasDigit: true,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '403',
    bank: 'Cora',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '323',
    bank: 'Mercado Pago',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '003',
    bank: 'Banco da Amazonia S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '752',
    bank: 'BNP Paribas Brasil',
    rules: {
      agencyFormat: '000',
      agencyHasDigit: false,
      accountFormat: '000000-000',
      accountHasDigit: true
    },
  },
  {
    id: '383',
    bank: 'Juno',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '133',
    bank: 'Cresol',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '173',
    bank: 'BRL Trust DTVM',
    rules: {
      agencyFormat: '000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '047',
    bank: 'Banco Banese',
    rules: {
      agencyFormat: '000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '208',
    bank: 'Banco BTG Pactual',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '613',
    bank: 'Banco Omni',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '332',
    bank: 'Acesso Soluções de pagamento',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '273',
    bank: 'CCR de São Miguel do Oeste',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000',
      accountHasDigit: false
    },
  },
  {
    id: '093',
    bank: 'Polocred',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '355',
    bank: 'Ótimo',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000-0',
      accountHasDigit: true
    },
  },
  {
    id: '380',
    bank: 'Picpay',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '278',
    bank: 'Banco Genial',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000-0',
      accountHasDigit: true
    },
  },
  {
    id: '412',
    bank: 'Banco Capital S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000',
      accountHasDigit: false
    },
  },
  {
    id: '748',
    bank: 'Banco Cooperativo Sicredi S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000',
      accountHasDigit: false
    },
  },
  {
    id: '741',
    bank: 'Banco Ribeirão Preto',
    rules: {
      agencyFormat: '00000',
      agencyHasDigit: false,
      accountFormat: '0000000000',
      accountHasDigit: false
    },
  },
  {
    id: '461',
    bank: 'ASAAS IP',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '623',
    bank: 'Banco Pan S.A.',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '536',
    bank: 'Neon',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '0000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '310',
    bank: 'VORTX DTVM LTDA',
    rules: {
      agencyFormat: '0000-0',
      agencyHasDigit: true,
      accountFormat: '000-0',
      accountHasDigit: true
    },
  },
  {
    id: '318',
    bank: 'Banco BMG',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '00000000',
      accountHasDigit: false
    },
  },
  {
    id: '450',
    bank: 'Fitbank',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '399',
    bank: 'HSBC Bank Brasil S.A.',
    rules: {
      agencyFormat: '0000-0',
      agencyHasDigit: true,
      accountFormat: '0000000-0',
      accountHasDigit: true
    },
  },
  {
    id: '756',
    bank: 'Bancoob (Banco Cooperativo do Brasil S.A.)',
    rules: {
      agencyFormat: '0000',
      agencyHasDigit: false,
      accountFormat: '000000000-0',
      accountHasDigit: true
    }
  },
];
