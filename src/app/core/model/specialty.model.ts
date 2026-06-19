export interface Specialty {
  id: string;
  name: string;
  description: string;
  main: boolean;
  treatments: string[];
  fatherSpecialtyId: string | null;
  country: string;
  staffTypeId: string;
}
