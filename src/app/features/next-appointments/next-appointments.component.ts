import { Component, inject, OnDestroy, ViewChild } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import {
  Appointment,
  AppointmentsPayload,
} from '../../core/model/appointments.model';
import {
  catchError,
  finalize,
  map,
  Observable,
  of,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';
import { APPOINTMENT_STATUS } from '../../shared/constants/appointment-status.constants';
import { Pagination } from '../../shared/interfaces/pagination.interface';
import { AppointmentService } from '../../shared/services/appointment.service';
import { FilesService } from '../../shared/services/files.service';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ImagePaths } from '../../shared/enums/image-paths.enum';
import { ModalDetailsAppointmentComponent } from './components/modal-details-appointment/modal-details-appointment.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-next-appointments',
  standalone: true,
  imports: [SharedModule, ModalDetailsAppointmentComponent],
  templateUrl: './next-appointments.component.html',
  styleUrl: './next-appointments.component.scss',
})
export class NextAppointmentsComponent implements OnDestroy {
  @ViewChild('menuDropdown') menuDropdown: any;

  protected listNextAppointments$: Observable<AppointmentsPayload> =
    new Observable<AppointmentsPayload>();
  protected appointmentSelected: any = null;
  protected appointmentOptions: any[] = APPOINTMENT_STATUS.filter(
    (status) => status.value !== 'Concluído' && status.value !== 'Cancelado'
  );
  protected appointmentStatusSelected: any = this.appointmentOptions[0].value;
  protected pagination: Pagination = {
    first: 0,
    rows: 7,
    page: 0,
    totalElements: 0,
  };
  protected loading: boolean = true;
  protected visibleModal: boolean = false;
  protected imagePath: typeof ImagePaths = ImagePaths;

  private _unsub$ = new Subject<void>();

  #appointmentsService = inject(AppointmentService);
  #filesService = inject(FilesService);
  #router = inject(Router);
  #authService = inject(AuthService);
  #logger = inject(LoggerService);
  #spinner = inject(NgxSpinnerService);

  protected menu_dropdown_items = [
    {
      label: 'Info. do agendamento',
      icon: 'icon-svg icon-info icon__menu-dropdown',
      command: () => {
        this.openModalDetails();
      },
      visible: true,
    },
    {
      label: 'Visualizar perfil',
      icon: 'icon-svg icon-person icon__menu-dropdown-sm',
      command: () => {
        this.#router.navigate(['/customer-profile/view', this.appointmentSelected.customer.id]);
      },
      visible: true,
    },
    // {
    //   label: 'Ativar produto',
    //   icon: 'icon-svg icon-done icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, true);
    //   },
    //   visible: true
    // },
    // {
    //   label: 'Desativar produto',
    //   icon: 'icon-svg icon-close icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, false);
    //   },
    //   visible: true
    // },
    // {
    //   label: 'Cancelar agendamento',
    //   icon: 'icon-svg icon-trash icon__menu-dropdown',
    //   command: () => {
    //     alert('Cancelar agendamento');
    //   },
    //   visible: true,
    // },
  ];

  ngOnInit() {
    this._getAppointments(
      this.#authService.userSnapshot?.userFullData?.id || '',
      this.appointmentStatusSelected.toString() || '',
      0,
      7
    );
  }

  private _getAppointments(
    staffId: string,
    statusName: string,
    page: number,
    size: number
  ) {
    // Emite sinal de cancelamento antes de novas requisições
    this._unsub$.next();

    this.#spinner.show('spinnerFullScreen');
    this.loading = true;
    this.listNextAppointments$ = this.#appointmentsService
      .getAppointmentsByProfessionalIdAndStatus(staffId, statusName, page, size)
      .pipe(
        tap((response) => {
          if (response.appointments.length > 0) {
            this.appointmentSelected = response.appointments[0];
          }

          this.pagination = {
            first: page * size,
            rows: size,
            totalElements: response.totalElements,
          };

          this._loadCustomerPhotos(response.appointments);
          this.#logger.info(
            'ListNextAppointmentsComponent: ',
            'List of next appointments \n',
            response
          );
        }),
        catchError((error) => {
          this.#logger.error(
            'ListNextAppointmentsComponent: ',
            'List of next appointments \n',
            error
          );
          return of({ appointments: [], totalElements: 0 });
        }),
        finalize(() => {
          this.#spinner.hide('spinnerFullScreen');
          this.loading = false;
        })
      );
  }

  protected filterAppointments(): void {
    this.selectAppointment(null);

    this._getAppointments(
      this.#authService.userSnapshot?.userFullData?.id || '',
      (this.appointmentStatusSelected || '').toString(),
      0,
      7
    );
  }

  selectAppointment(item: any) {
    this.appointmentSelected = item;
  }

  protected onPageChange(event: any) {
    this._getAppointments(
      this.#authService.userSnapshot?.userFullData?.id || '',
      (this.appointmentStatusSelected || '').toString(),
      event.first / event.rows,
      event.rows
    );
  }

  private _loadCustomerPhotos(appointments: Appointment[]): void {
    appointments.forEach((appointment) => {
      // Inicializa o estado de carregamento da foto
      appointment.customer.photoLoading = true;

      if (appointment.customer.photo) {
        this.#filesService
          .getImageByHash(appointment.customer.photo)
          .pipe(
            takeUntil(this._unsub$),
            map((image) => ({
              ...appointment.customer,
              photo: URL.createObjectURL(image),
              photoLoading: false,
            })),
            catchError((error) => {
              this.#logger.error(
                'ViewProfessionalsListComponent: ',
                'Get Image\n',
                error
              );
              return of({
                ...appointment.customer,
                photo: ImagePaths.USER_PHOTO_DEFAULT,
                photoLoading: false,
              });
            })
          )
          .subscribe((updatedCustomer) => {
            // Atualiza a foto do profissional no array diretamente
            appointment.customer.photo = updatedCustomer.photo;
            appointment.customer.photoLoading = updatedCustomer.photoLoading;
          });
      } else {
        appointment.customer.photo = ImagePaths.USER_PHOTO_DEFAULT;
        appointment.customer.photoLoading = false;
      }
    });
  }

  protected toggleMenuDropdown(appointment: Appointment, event: Event) {
    this.appointmentSelected = appointment;
    this.menuDropdown.toggle(event);
  }

  protected openModalDetails() {
    this.visibleModal = true;
  }

  ngOnDestroy(): void {
    this._unsub$.next();
    this._unsub$.complete();
  }
}
