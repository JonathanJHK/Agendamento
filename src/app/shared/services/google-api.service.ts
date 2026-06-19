import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class GoogleApiService {
  private apiKey = environment.googleApiKey;
  public apiCarregou: Observable<boolean> = of(false);

  #http = inject(HttpClient);

  constructor(private httpClient: HttpClient) {}

  private apiCarregouSubject: BehaviorSubject<boolean> = new BehaviorSubject(
    false
  );
  public apiCarregou$: Observable<boolean> =
    this.apiCarregouSubject.asObservable();

  public carregarApiCompartilhandoReplay() {
    this.apiCarregou$ = this.carregarApi().pipe(
      shareReplay({ bufferSize: 1, refCount: true }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  private carregarApi(): Observable<any> {
    return this.httpClient.jsonp(
      `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&libraries=drawing,places`,
      'callback'
    );
  }

  getTimeZone(lat: number, lng: number) {
    return this.httpClient.post<any>(
      `${environment.routergooUrl}/google/time-zone`,
      {
        latitude: lat,
        longitude: lng,
      },
      { responseType: 'text' as 'json' }
    );
  }
}
