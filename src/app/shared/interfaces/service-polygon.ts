export interface LocationData {
  id: string;
  name: string;
  points: LocationPoint[];
  country: string;
  organizationId: string;
  createUserId: string;
  active: boolean;
  riskRegion: boolean;
  staffId: string;
  polygon?: google.maps.Polygon;
}

export interface LocationPoint {
  latitude: number;
  longitude: number;
}
