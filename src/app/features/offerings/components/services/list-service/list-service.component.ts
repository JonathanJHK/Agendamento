import { Component, inject, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService, MessageService } from 'primeng/api';
import { catchError, finalize, Observable, of, switchMap, tap } from 'rxjs';
import { ServicePayload } from '../../../../../core/model/service.model';
import { AuthService } from '../../../../../shared/services/auth.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ServicesService } from '../../../../../shared/services/services.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { ModalDetailsServiceComponent } from './components/modal-details-service/modal-details-service.component';
import { Specialty } from '../../../../../core/model/specialty.model';
import { ProfessionalService } from '../../../../../shared/services/professional.service';
import { SpecialtyService } from '../../../../../shared/services/specialty.service';
import { ModalEditServiceComponent } from './components/modal-edit-service/modal-edit-service.component';

@Component({
  selector: 'app-list-service',
  standalone: true,
  imports: [
    SharedModule,
    ModalDetailsServiceComponent,
    ModalEditServiceComponent,
  ],
  templateUrl: './list-service.component.html',
  styleUrl: './list-service.component.scss',
})
export class ListServiceComponent {
  @ViewChild('menuDropdown') menuDropdown: any;

  protected loading: boolean = true;
  protected selectedService: ServicePayload = {} as ServicePayload;
  protected visibleModal: boolean = false;
  protected visibleModalEdit: boolean = false;
  protected totalRecords: number = 0;

  protected services$: Observable<{
    services: ServicePayload[];
    totalElements: number;
  }> = new Observable<{ services: ServicePayload[]; totalElements: number }>();
  protected specialties$ = new Observable<Specialty[]>();

  #servicesService = inject(ServicesService);
  #specialtyService = inject(SpecialtyService);
  #professionalService = inject(ProfessionalService);
  #authService = inject(AuthService);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #logger = inject(LoggerService);
  #confirmationService = inject(ConfirmationService);

  protected menu_dropdown_items = [
    {
      label: 'Visualizar serviço',
      icon: 'icon-svg icon-search icon__menu-dropdown',
      command: () => {
        this.openModalDetails();
      },
      visible: true,
    },
    {
      label: 'Editar serviço',
      icon: 'icon-svg icon-edit icon__menu-dropdown-sm',
      command: () => {
        this.openModalEdit();
      },
      visible: true,
    },
    // {
    //   label: 'Ativar serviço',
    //   icon: 'icon-svg icon-done icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, true);
    //   },
    //   visible: true
    // },
    // {
    //   label: 'Desativar serviço',
    //   icon: 'icon-svg icon-close icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, false);
    //   },
    //   visible: true
    // },
    {
      label: 'Remover Serviço',
      icon: 'icon-svg icon-trash icon__menu-dropdown',
      command: () => {
        this.openDeleteModal(this.selectedService);
      },
      visible: true,
    },
  ];

  ngOnInit(): void {
    this.getSpecialties();
    this._loadServices(0, 10);
  }

  private _loadServices(page: number, size: number): void {
    this.#spinner.show('spinnerFullScreen');
    this.loading = true;

    this.services$ = this.#servicesService
      .getServiceByProfessional(
        this.#authService.userSnapshot!.userFullData!.id,
        page,
        size,
        'name',
        'asc'
      )
      .pipe(
        tap((data) => {
          this.totalRecords = data.totalElements;
          this.#logger.info('ListServiceComponent: ', 'List Services\n', data);
        }),
        catchError((error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao buscar os serviços cadastrados. Por favor, tente novamente.',
          });
          this.#logger.error(
            'ListServiceComponent: ',
            'List Services\n',
            error
          );
          return of({ services: [], totalElements: 0 });
        }),
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      );
  }

  protected getSpecialties() {
    this.specialties$ = this.#professionalService
      .getProfessionalTypeIdsByOrganization()
      .pipe(
        catchError((error) => {
          this.#logger.error(
            'ListServiceComponent: ',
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
                'ListServiceComponent: ',
                'Specialties By Professional Type\n',
                error
              );
              // Retorna um array vazio em caso de erro
              return of([]);
            })
          )
        )
      );
  }

  protected updateServiceInList(updatedService: ServicePayload) {
    this.loading = true;

    this.services$ = this.services$.pipe(
      tap((data) => {
        const updatedServices = data.services.map((service) =>
          service.id === updatedService.id ? updatedService : service
        );
        return { services: updatedServices, totalElements: data.totalElements };
      }),
      finalize(() => (this.loading = false))
    );
  }

  protected onPageChange(event: any) {
    this._loadServices(event.first / event.rows, event.rows);
  }

  protected toggleMenuDropdown(service: ServicePayload, event: Event) {
    this.selectedService = service;
    this.updateMenuVisibility();
    this.menuDropdown.toggle(event);
  }

  protected updateMenuVisibility() {
    this.menu_dropdown_items = this.menu_dropdown_items.map((item) => {
      if (item.label === 'Ativar serviço') {
        item.visible = !this.selectedService?.active;
      } else if (item.label === 'Desativar serviço') {
        item.visible = this.selectedService?.active;
      }
      return item;
    });
  }

  protected openModalDetails() {
    this.visibleModal = true;
  }

  protected openModalEdit() {
    this.visibleModalEdit = true;
  }

  protected openDeleteModal(service: ServicePayload): void {
    this.#confirmationService.confirm({
      header: 'Confirmar exclusão',
      message: `Tem certeza de que deseja excluir o serviço "${service.name}"?`,
      acceptIcon: 'pi pi-check mr-2',
      rejectIcon: 'pi pi-times mr-2',
      rejectButtonStyleClass:
        'p-button-outlined p-button-secondary p-button-sm',
      acceptButtonStyleClass: 'p-button-sm p-button-danger',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.deleteService(service);
      },
      reject: () => {
        this.#logger.info('ListServiceComponent: ', ' Delete Service canceled');
      },
    });
  }

  private deleteService(service: ServicePayload) {
    if (service.id && service) {
      this.#spinner.show('spinnerFullScreen');
      this.loading = true;

      this.#servicesService
        .deleteServiceById(service.id, service)
        .pipe(
          tap(() => {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso!',
              detail: 'Serviço excluido com sucesso.',
            });
            this.#logger.info('ListServiceComponent: ', 'Delete Service');
            this.services$ = this.services$.pipe(
              tap((data) => {
                const updatedServices = data.services.filter(
                  (service) => service.id !== service.id
                );
                return {
                  services: updatedServices,
                  totalElements: data.totalElements - 1,
                };
              })
            );
          }),
          catchError((error) => {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail:
                'Ocorreu um erro ao excluir o serviço. Por favor, tente novamente.',
            });
            this.#logger.error(
              'ListServiceComponent: ',
              'Delete Service',
              error
            );
            return of({});
          }),
          finalize(() => {
            this.loading = false;
            this.#spinner.hide('spinnerFullScreen');
          })
        )
        .subscribe();
    } else {
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro!',
        detail:
          'Ocorreu um erro ao excluir o serviço. Por favor, tente novamente.',
      });
      this.#logger.error('ListServiceComponent: ', 'Delete Service');
    }
  }
}
