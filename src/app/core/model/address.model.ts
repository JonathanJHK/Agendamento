export interface Address {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  province: string;
  state: string;
  zipCode: string;
  country: string;
  point: Point;
  timeZoneAddress: string;
}

export interface Point {
  latitude: number;
  longitude: number;
}
