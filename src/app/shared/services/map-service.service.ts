import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LocationData } from '../interfaces/service-polygon';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class MapServiceService {
  #http = inject(HttpClient);
  #authService = inject(AuthService);

  private storageKey = 'savedPolygons';

  constructor() {}

  getLocations(): Observable<LocationData[]> {
    const params = new HttpParams().set(
      'email',
      this.#authService.userSnapshot!.email
    );

    return this.#http
      .get<any>(`${environment.organizationgooUrl}/staff/email`, { params })
      .pipe(
        map((response) =>
          response.locations.map((location: any) => {
            return {
              id: location.id,
              name: location.name,
              points: location.points,
              country: location.country || 'Unknown',
              organizationId: location.organizationId,
              createUserId: location.createUserId,
              active: location.active,
              riskRegion: location.riskRegion,
              staffId: location.staffId,
            };
          })
        )
      );
  }

  saveLocation(location: LocationData): Observable<any> {
    return this.#http.post(
      `${environment.organizationgooUrl}/location`,
      location
    );
  }

  deletePolygon(locationId: string): Observable<any> {
    const params = new HttpParams().set('id', locationId);
    return this.#http.delete(`${environment.organizationgooUrl}/location`, {
      params,
    });
  }
}
