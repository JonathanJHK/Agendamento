import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import {
  Observable,
  catchError,
  finalize,
  forkJoin,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { TypeService } from '../../../../../core/model/service.model';
import { Specialty } from '../../../../../core/model/specialty.model';
import { AuthService } from '../../../../../shared/services/auth.service';
import { LocalStorageService } from '../../../../../shared/services/local-storage.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProfessionalService } from '../../../../../shared/services/professional.service';
import { ServicesService } from '../../../../../shared/services/services.service';
import { SpecialtyService } from '../../../../../shared/services/specialty.service';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-new-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './new-service.component.html',
  styleUrl: './new-service.component.scss',
})
export class NewServiceComponent {
  protected loading: boolean = false;
  protected type_register: string = 'service';
  protected timeDuration: number = 0;

  protected allData$: Observable<{
    specialties: Specialty[];
    typeServices: TypeService[];
  }> = new Observable<{
    specialties: Specialty[];
    typeServices: TypeService[];
  }>();

  #router = inject(Router);
  #authService = inject(AuthService);
  #localStorageService = inject(LocalStorageService);
  #specialtyService = inject(SpecialtyService);
  #professionalService = inject(ProfessionalService);
  #serviceService = inject(ServicesService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  #formBuilderService = inject(NonNullableFormBuilder);

  protected initialFormValues = {
    organizationId: environment.organizationId,
    name: '',
    description: '',
    country: this.#authService.userSnapshot?.country
      ? this.#authService.userSnapshot?.country
      : '',
    time: '',
    unitPrice: 0.01,
    languageId: this.#localStorageService.getLanguageID(),
    active: true,
    serviceTypeId: '',
    tax: 10,
    staffId: this.#authService.userSnapshot!.userFullData!.id,
    specialtyId: '',
    atHome: true,
    onSite: false,
    online: false,
  };

  protected formService = this.#formBuilderService.group({
    organizationId: [environment.organizationId, Validators.required],
    name: ['', Validators.required],
    description: [''],
    country: [
      this.#authService.userSnapshot?.country
        ? this.#authService.userSnapshot?.country
        : '',
      Validators.required,
    ],
    time: ['', Validators.required],
    unitPrice: [0.01, Validators.required],
    languageId: [
      this.#localStorageService.getLanguageID(),
      Validators.required,
    ],
    active: [true, Validators.required],
    serviceTypeId: ['', Validators.required],
    tax: [10, Validators.required],
    staffId: [
      this.#authService.userSnapshot!.userFullData!.id,
      Validators.required,
    ],
    specialtyId: ['', Validators.required],
    atHome: [true, Validators.required],
    onSite: [false, Validators.required],
    online: [false, Validators.required],
  });

  ngOnInit() {
    this._fetchAllData();
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formService!.controls;
  }

  private _resetForm(): void {
    Object.keys(this.formService.controls).forEach((key) => {
      if (
        ['name', 'description', 'time', 'unitPrice', 'specialtyId'].includes(
          key
        )
      ) {
        this.formService.get(key)?.reset('');
      }
    });
    this.timeDuration = 0;
  }

  changeTypeRegister() {
    this.#router.navigate([
      '/professional/register/' + this.type_register + '/new',
    ]);
  }

  /**
   * Busca todos os dados para o forms e configura os observáveis
   *
   * 1. Obtém os IDs dos tipos de profissionais por organização
   * 2. Obtém os tipo de serviço de acordo com o país
   * 3. Obtém as especialidades por IDs dos tipos de profissionais
   *
   * @returns {void}
   */
  private _fetchAllData(): void {
    // Exibe o spinner
    this.#spinner.show('spinnerFullScreen');

    // Obtém os IDs dos tipos de profissionais por organização
    const staffIds$ = this.#professionalService
      .getProfessionalTypeIdsByOrganization()
      .pipe(
        catchError((error) => {
          this.#logger.error(
            'NewServiceComponent: ',
            'Professional Types IDs By Organization\n',
            error
          );
          // Retorna um array vazio em caso de erro
          return of([]);
        }),
        switchMap((ids) =>
          this.#specialtyService.getSpecialtiesbyStaffTypeId(ids).pipe(
            catchError((error) => {
              this.#logger.error(
                'NewServiceComponent: ',
                'Specialties By Professional Type\n',
                error
              );
              // Retorna um array vazio em caso de erro
              return of([]);
            })
          )
        )
      );

    // Obtém os serviços por tipo de serviço de acordo com o país
    const typeServices$ = this.#serviceService
      .getTypeServicesByCountry(this.#authService.userSnapshot!.country)
      .pipe(
        catchError((error) => {
          this.#logger.error(
            'NewServiceComponent: ',
            'Type Services By Country\n',
            error
          );
          // Retorna um array vazio em caso de erro
          return of([]);
        })
      );

    // Usa o forkJoin para buscar os dados e manipular os observáveis
    this.allData$ = forkJoin({
      specialties: staffIds$,
      typeServices: typeServices$,
    }).pipe(
      tap(({ specialties, typeServices }) => {
        this.#logger.info(
          'NewServiceComponent: ',
          'Fetch All Data\n',
          'Type Services:\n',
          typeServices,
          '\nSpecialties:\n',
          specialties
        );

        if (typeServices.length > 0) {
          this.formService.patchValue({
            serviceTypeId: typeServices[0].id,
          });
        }
      }),
      // Captura quaisquer erros e os registra
      catchError((error) => {
        this.#logger.error('NewServiceComponent: ', 'Fetch All Data\n', error);
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Error',
          detail:
            'Ocorreu um erro ao buscar os dados. Tente novamente ou contacte o suporte.',
        });
        // Retorna um array vazio em caso de erro
        return of({ specialties: [], typeServices: [] });
      }),
      // Esconde o spinner quando o observable é completado
      finalize(() => this.#spinner.hide('spinnerFullScreen'))
    );
  }

  protected convertMinutesToOffsetTime(minutes: number | any) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    const seconds = 0;

    this.formService.patchValue({
      time: `${hours.toString().padStart(2, '0')}:${remainingMinutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}+00:00`,
    });
  }

  protected saveService() {
    this.loading = true;
    this.#spinner.show('spinnerFullScreen');
    this.#serviceService
      .saveService(this.formService.getRawValue())
      .pipe(
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      )
      .subscribe({
        next: (response) => {
          this._resetForm();
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Serviço cadastrado com sucesso!',
          });
          this.#logger.info(
            'NewServiceComponent: ',
            'Save Service\n',
            response
          );
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Falha ao cadastrar o serviço! Tente novamente.',
          });
          this.#logger.error('NewServiceComponent: ', 'Save Service\n', error);
        },
      });
  }
}
