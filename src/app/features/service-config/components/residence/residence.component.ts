import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import {
  ProfessionalFullDataPayload,
  ProfessionalUpdate,
} from '../../../../core/model/professional.model';
import { LocationData } from '../../../../shared/interfaces/service-polygon';
import { AuthService } from '../../../../shared/services/auth.service';
import { LoggerService } from '../../../../shared/services/logger.service';
import { MapServiceService } from '../../../../shared/services/map-service.service';
import { ProfessionalService } from '../../../../shared/services/professional.service';
import { SharedModule } from '../../../../shared/shared.module';
import { HoursServiceComponent } from './components/hours-service/hours-service.component';
import { catchError, finalize, Observable, of, tap } from 'rxjs';

@Component({
  selector: 'app-residence',
  standalone: true,
  imports: [SharedModule, HoursServiceComponent],
  templateUrl: './residence.component.html',
  styleUrl: './residence.component.scss',
})
export class ResidenceComponent {
  protected polygonsData$ = new Observable<LocationData[]>();
  protected loading: boolean = false;

  #mapServiceService = inject(MapServiceService);
  #professionalService = inject(ProfessionalService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #router = inject(Router);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #authService = inject(AuthService);
  #logger = inject(LoggerService);

  protected formProfessionalEditProfile = this.#formBuilderService.group({
    id: ['', Validators.required],
    staffTypeId: ['', Validators.required],
    atHome: [false],
  });

  constructor() {
    this._loadSavedPolygons();
    this._getHomeDisponible();
  }

  navigateToMapService() {
    this.#router.navigate(['/professional/map-service']);
  }

  private _loadSavedPolygons() {
    this.#spinner.show('spinnerFullScreen');

    this.polygonsData$ = this.#mapServiceService.getLocations().pipe(
      tap((polygons) => {
        this.#logger.info(
          'ResidenceComponent: ',
          'Load Saved Locations\n',
          polygons
        );
      }),
      catchError((error) => {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail:
            'Ocorreu um erro ao buscar as localidades. Por favor, tente novamente.',
        });
        this.#logger.error(
          'ResidenceComponent: ',
          'Load Saved Locations\n',
          error
        );
        return of([]);
      }),
      finalize(() =>
        this.#spinner.hide('spinnerFullScreen')
      )
    );
  }

  private _getHomeDisponible() {
    this.#authService.getUserFullData().pipe(
      tap((response) => {
        const professional: ProfessionalFullDataPayload = response as ProfessionalFullDataPayload
        this.formProfessionalEditProfile.patchValue({
          id: professional.id,
          staffTypeId: professional.staffType.id,
          atHome: professional.atHome || false,
        });

        this.#logger.info(
          'ResidenceComponent: ',
          'User Full Data for At Home\n',
          professional
        );
      }),
      catchError((error) => {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao buscar os dados da disponibilidade a domicílio. Tente novamente.',
        });
        this.#logger.error(
          'ResidenceComponent: ',
          'User Full Data for At Home\n',
          error
        );
        return of({});
      })).subscribe();
  }

  protected onAtHome(): void {
    this.loading = true;
    this.#professionalService
      .updateProfessional(
        this.formProfessionalEditProfile.value as ProfessionalUpdate
      )
      .subscribe({
        next: (data) => {
          this.loading = false;
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Modo de Atendimento atualizado com sucesso!',
          });
          this.#logger.info(
            'ResidenceComponent: ',
            'Save Edit Profile\n',
            data
          );
        },
        error: (error) => {
          this.loading = false;
          this.#logger.error(
            'ResidenceComponent: ',
            'Save Edit Profile\n',
            error
          );
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Erro ao atualizar o modo de atendimento. Por favor, tente novamente.',
          });
        },
      });
  }
}
