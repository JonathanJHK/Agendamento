import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { GoogleMap } from '@angular/google-maps';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService, MessageService } from 'primeng/api';
import { catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProfessionalFullDataPayload } from '../../core/model/professional.model';
import {
  LocationData,
  LocationPoint,
} from '../../shared/interfaces/service-polygon';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';
import { MapServiceService } from '../../shared/services/map-service.service';
import { SharedModule } from '../../shared/shared.module';
declare var google: any;

@Component({
  selector: 'app-map-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './map-service.component.html',
  styleUrl: './map-service.component.scss',
})
export class MapServiceComponent {
  @ViewChild('polygonCard') private polygonNameCard!: ElementRef;
  @ViewChild('mapOverlay') private mapOverlay!: ElementRef;
  @ViewChild('inputPlaceSearchBox') private inputPlaceSearchBox!: ElementRef;

  @ViewChild(GoogleMap, { static: false }) set map(googleMap: GoogleMap) {
    if (googleMap) {
      this._initDrawingManager(googleMap);
    }
  }

  private mapGoogle!: GoogleMap;
  private drawingManager: any;
  private currentPolygon: google.maps.Polygon | null = null;
  public polygonName: string = '';
  public polygons: LocationData[] = [];
  private staffId: string = '';

  options: google.maps.MapOptions = {
    fullscreenControl: false,
    streetViewControl: false,
    mapTypeControl: false,
    center: { lat: -20.4435, lng: -54.6478 },
    zoom: 15,
  };

  #mapServiceService = inject(MapServiceService);
  #authService = inject(AuthService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #confirmationService = inject(ConfirmationService);

  constructor() {
    this._getProfessionalId();
  }

  /**
   * Método responsável por inicializar o DrawingManager do Google Maps e
   * adicionar um evento de "polygoncomplete" para capturar a completude do
   * desenho do polígono.
   *
   * @param {GoogleMap} map - A instância do GoogleMap.
   */
  private _initDrawingManager(map: GoogleMap) {
    // Configurações do DrawingManager
    const drawingOptions = {
      // Modo de desenho definido como POLYGON
      drawingMode: google.maps.drawing.OverlayType.POLYGON,
      // Desabilita o controle de desenho
      drawingControl: false,
      // Opções do controle de desenho
      drawingControlOptions: {
        // Posiciona o controle de desenho no centro superior
        position: google.maps.ControlPosition.TOP_CENTER,
        // Modos de desenho disponíveis
        drawingModes: [google.maps.drawing.OverlayType.POLYGON],
      },
      // Opções do polígono
      polygonOptions: {
        // Cor da borda do polígono
        strokeColor: '#0000FF',
        // Define o polígono como editável
        editable: true,
        // Cor de preenchimento do polígono
        fillColor: '#85249a',
        // Opacidade da borda do polígono
        strokeOpacity: 0.8,
        // Espessura da borda do polígono
        strokeWeight: 2,
        // Opacidade do preenchimento do polígono
        fillOpacity: 0.35,
      },
    };

    // Instancia o DrawingManager com as configurações definidas
    this.drawingManager = new google.maps.drawing.DrawingManager(
      drawingOptions
    );
    // Vincula o DrawingManager ao Google Map
    this.drawingManager.setMap(map.googleMap);

    // Adiciona um evento de "polygoncomplete" para capturar a completude do desenho
    google.maps.event.addListener(
      this.drawingManager,
      'polygoncomplete',
      (polygon: google.maps.Polygon) => {
        // Armazena o polígono em uma variável de instância
        this.currentPolygon = polygon;
        // Desativa o modo de desenho
        this.drawingManager.setDrawingMode(null);
        // Mostra o card de nomeação do polígono
        this._showNameCard();
        // Mostra a sobreposição
        this._showOverlay();
      }
    );

    // Armazena a instância do Google Map em uma variável de instância
    this.mapGoogle = map;

    // Verifica se o usuário tem um endereço salvo
    const professional: ProfessionalFullDataPayload = this.#authService
      .userSnapshot?.userFullData as ProfessionalFullDataPayload;
    if (professional?.address.point) {
      // Move o mapa para o ponto salvo
      this.mapGoogle.panTo({
        lat: professional?.address.point.latitude,
        lng: professional?.address.point.longitude,
      });
    }

    // Carrega os polígonos salvos no mapa
    this._loadSavedPolygons(map);
    this._initGooglePlaceAutocomplete();
  }

  private _initGooglePlaceAutocomplete(): void {
    const autocomplete = new google.maps.places.Autocomplete(
      this.inputPlaceSearchBox.nativeElement,
      {
        types: ['geocode'],
      }
    );

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (place.geometry.viewport) {
        const bounds = new google.maps.LatLngBounds();
        bounds.union(place.geometry.viewport);
        this.mapGoogle.fitBounds(bounds);
        this.inputPlaceSearchBox.nativeElement.value = '';
      } else {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail: 'Endereço inválido',
        });
      }
    });
  }

  private _getProfessionalId() {
    this.#authService.getUserFullData().subscribe({
      next: (user) => {
        if (user) {
          this.staffId = user.id;
        }
      },
      error: (error) => {
        this.#logger.error(
          'MapServiceComponent: ',
          'Professional Full Data\n',
          error
        );
      },
    });
  }

  /**
   * Salva o nome do polígono e os pontos de seu contorno.
   * Obtém o país do primeiro ponto do polígono e salva os dados
   * do polígono no serviço de mapa.
   * Em seguida, atualiza o array de polígonos e oculta o card de nomeação.
   * O modo de desenho é reativado.
   */
  protected savePolygonName() {
    // Verifica se o polígono e o nome foram definidos
    if (this.currentPolygon && this.polygonName) {
      const paths = this.currentPolygon.getPaths().getArray(); // Obtém os caminhos do polígono
      let locationPoints: LocationPoint[] = []; // Array para armazenar os pontos do polígono

      // Percorre os caminhos e os pontos dos caminhos
      paths.forEach(
        (path: google.maps.MVCArray<google.maps.LatLng>, index: number) => {
          path.getArray().forEach((latLng: google.maps.LatLng) => {
            locationPoints.push({
              latitude: latLng.lat(),
              longitude: latLng.lng(),
            }); // Adiciona os pontos ao array
          });
        }
      );

      const firstPoint = locationPoints[0]; // Obtém o primeiro ponto do polígono
      // Adiciona o primeiro ponto ao array para formar um polígono fechado
      locationPoints.push(firstPoint);

      // Obtém o país do primeiro ponto do polígono
      this._getCountryFromCoordinates(firstPoint.latitude, firstPoint.longitude)
        .then((country) => {
          const newLocationData: LocationData = {
            id: '',
            name: this.polygonName, // Nome do polígono
            points: locationPoints, // Pontos do polígono
            country: country, // País do polígono
            organizationId: environment.organizationId, // Id da organização
            createUserId: this.#authService.userSnapshot?.id || '', // Id do usuário criador
            active: true, // Indica se o polígono está ativo
            riskRegion: false, // Indica se o polígono é uma região de risco
            staffId: this.staffId, // Id do profissional
          };

          this.#logger.info(
            'MapServiceComponent: ',
            'New Location\n',
            newLocationData
          );

          // Salva os dados do polígono no serviço de mapa
          this.#mapServiceService.saveLocation(newLocationData).subscribe({
            next: (response) => {
              this.#logger.info(
                'MapServiceComponent: ',
                'Save Location\n',
                response
              );
              this.polygons.push(newLocationData); // Adiciona os dados do polígono ao array de polígonos

              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'success',
                summary: 'Sucesso',
                detail: 'Localidade salvo com sucesso!',
              });

              // Exibe a informação do polígono
              this._showInfoWindow(
                this.polygonName,
                locationPoints.map((point) => ({
                  lat: point.latitude,
                  lng: point.longitude,
                })),
                this.mapGoogle
              );

              // Oculta o card após salvar
              const nameCard = this.polygonNameCard.nativeElement;
              nameCard.style.display = 'none';
              this.polygonName = ''; // Limpa o campo de entrada de nome

              this.currentPolygon = null; // Remove o polígono do mapa
              this._hideOverlay(); // Oculta a sobreposição
              this.drawingManager.setDrawingMode(
                google.maps.drawing.OverlayType.POLYGON
              ); // Reativa o modo de desenho
            },
            error: (error) => {
              this.#logger.error(
                'MapServiceComponent: ',
                'Save Location\n',
                error
              );
              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'error',
                summary: 'Erro',
                detail:
                  'Ocorreu um erro ao salvar a localização. Por favor, tente novamente.',
              });
            },
          });
        })
        .catch((error) => {
          this.#logger.error('MapServiceComponent: ', 'Get Country\n', error);
          this.currentPolygon = null;
          this._hideOverlay();
          this.drawingManager.setDrawingMode(
            google.maps.drawing.OverlayType.POLYGON
          ); // Reativa o modo de desenho
        });
    }
  }

  protected opendDeleteModal(polygonData: LocationData): void {
    this.#confirmationService.confirm({
      header: 'Confirmar exclusão',
      message: `Tem certeza de que deseja excluir a localização "${polygonData.name}"?`,
      acceptIcon: 'pi pi-check mr-2',
      rejectIcon: 'pi pi-times mr-2',
      rejectButtonStyleClass:
        'p-button-outlined p-button-secondary p-button-sm',
      acceptButtonStyleClass: 'p-button-sm p-button-danger',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.deletePolygon(polygonData);
      },
      reject: () => {
        this.#logger.info('MapServiceComponent: ', 'Delete Polygon canceled');
      },
    });
  }

  protected deletePolygon(polygonData: LocationData) {
    this.#spinner.show('spinnerFullScreen');
    this.#mapServiceService
      .deletePolygon(polygonData.id)
      .pipe(
        tap((response) => {
          if (polygonData.polygon) {
            polygonData.polygon.setMap(null); // Remove o polígono do mapa
          }
          // Remove o polígono do array
          this.polygons = this.polygons.filter(
            (p) => p.name !== polygonData.name
          );

          this.#logger.info(
            'MapServiceComponent: ',
            'Delete Polygon\n',
            response
          );
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Localidade excluida com sucesso!',
          });
        }),
        catchError((error) => {
          this.#logger.error(
            'MapServiceComponent: ',
            'Delete Polygon\n',
            error
          );
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Ocorreu um erro ao excluir a localização. Por favor, tente novamente.',
          });
          return of(null);
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  protected cancelNaming() {
    if (this.currentPolygon) {
      this.currentPolygon.setMap(null); // Remove o polígono do mapa
      this.currentPolygon = null;
    }

    const nameCard = this.polygonNameCard.nativeElement;
    nameCard.style.display = 'none';
    this.polygonName = ''; // Limpar o campo de entrada de nome
    this._hideOverlay();
    this.drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON); // Reativa o modo de desenho
  }

  /**
   * Carrega os polígonos salvos no banco de dados e os adiciona ao mapa.
   *
   * @param {GoogleMap} map - A instância do GoogleMap.
   */
  private _loadSavedPolygons(map: GoogleMap) {
    this.#spinner.show('spinnerFullScreen');

    this.#mapServiceService.getLocations().subscribe({
      next: (polygons) => {
        this.#logger.info('MapServiceComponent: ', 'Get Locations\n', polygons);

        polygons.forEach((polygonData) => {
          const polygonCoords = polygonData.points.map((point) => ({
            lat: point.latitude,
            lng: point.longitude,
          }));

          // Cria o polígono
          const polygon = new google.maps.Polygon({
            paths: polygonCoords,
            strokeColor: '#0000FF',
            fillColor: '#85249a',
            strokeOpacity: 0.8,
            strokeWeight: 2,
            fillOpacity: 0.35,
            map: map.googleMap,
          });

          // Exibe a informação do polígono
          this._showInfoWindow(polygonData.name, polygonCoords, map);

          polygonData.polygon = polygon; // Armazene a referência ao polígono
          this.polygons.push(polygonData);
        });

        this.#spinner.hide('spinnerFullScreen');
      },
      error: (error) => {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail:
            'Ocorreu um erro ao buscar as localidades. Por favor, tente novamente.',
        });
        this.#spinner.hide('spinnerFullScreen');

        this.#logger.error('MapServiceComponent: ', 'Get Locations\n', error);
      },
    });
  }

  private _getCountryFromCoordinates(
    lat: number,
    lng: number
  ): Promise<string> {
    const geocoder = new google.maps.Geocoder();
    const latLng = new google.maps.LatLng(lat, lng);

    return new Promise((resolve, reject) => {
      geocoder.geocode(
        { location: latLng },
        (results: any[], status: string) => {
          if (status === 'OK') {
            const country = results.find((result) =>
              result.types.includes('country')
            );
            resolve(country ? country.formatted_address : 'Unknown');
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail: 'Falha ao obter o país.',
            });
            reject(
              'Geocode was not successful for the following reason: ' + status
            );
          }
        }
      );
    });
  }

  protected focusPolygon(locationData: LocationData) {
    const bounds = new google.maps.LatLngBounds();
    locationData.points.forEach((point) =>
      bounds.extend({ lat: point.latitude, lng: point.longitude })
    );
    this.mapGoogle.fitBounds(bounds);
  }

  private _showInfoWindow(name: string, polygonCoords: any[], map: GoogleMap) {
    // Calcula o centro do polígono
    const bounds = new google.maps.LatLngBounds();
    polygonCoords.forEach((coord) => bounds.extend(coord));
    const center = bounds.getCenter();

    const contentString = `<div>
        <h3 class="m-0">${name}</h3>
      </div>`;
    const infoWindow = new google.maps.InfoWindow({
      content: contentString,
      position: center,
      disableAutoPan: true,
    });
    infoWindow.open(map.googleMap);
  }

  private _showNameCard() {
    const nameCard = this.polygonNameCard.nativeElement;
    nameCard.style.display = 'block';
  }

  private _showOverlay() {
    const overlay = this.mapOverlay.nativeElement;
    overlay.style.display = 'block';
  }

  private _hideOverlay() {
    const overlay = this.mapOverlay.nativeElement;
    overlay.style.display = 'none';
  }
}
