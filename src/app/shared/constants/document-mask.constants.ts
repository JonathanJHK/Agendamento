import { UserType } from '../enums/user-type.enum';

export const DOCUMENT_MASK = [
  {
    label: 'CPF',
    mask: '000.000.000-00',
    person: UserType.PROFESSIONAL_NATURAL_PERSON,
  },
  {
    label: 'RNE',
    mask: '000000000',
    person: UserType.PROFESSIONAL_NATURAL_PERSON,
  },
  {
    label: 'PASSAPORTE',
    mask: 'AAA000000',
    person: UserType.PROFESSIONAL_NATURAL_PERSON,
  },
  {
    label: 'RG',
    mask: '00.000.000-0',
    person: UserType.PROFESSIONAL_NATURAL_PERSON,
  },
  {
    label: 'CNPJ',
    mask: '00.000.000/0000-00',
    person: UserType.PROFESSIONAL_LEGAL_ENTITY,
    organization: UserType.ORGANIZATION_LEGAL_ENTITY,
  },
];
