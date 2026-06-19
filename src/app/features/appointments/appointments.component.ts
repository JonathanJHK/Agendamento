import { Component, inject, OnDestroy } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { catchError, finalize, map, Observable, of, Subject, takeUntil, tap } from 'rxjs';
import {
  Appointment,
  AppointmentsPayload,
} from '../../core/model/appointments.model';
import { APPOINTMENT_STATUS } from '../../shared/constants/appointment-status.constants';
import { ImagePaths } from '../../shared/enums/image-paths.enum';
import { Pagination } from '../../shared/interfaces/pagination.interface';
import { AppointmentService } from '../../shared/services/appointment.service';
import { AuthService } from '../../shared/services/auth.service';
import { FilesService } from '../../shared/services/files.service';
import { LoggerService } from '../../shared/services/logger.service';
import { SharedModule } from '../../shared/shared.module';
import { AppointmentsDetailsComponent } from './components/appointments-details/appointments-details.component';
import { AppointmentsListComponent } from './components/appointments-list/appointments-list.component';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [
    SharedModule,
    AppointmentsListComponent,
    AppointmentsDetailsComponent,
  ],
  templateUrl: './appointments.component.html',
  styleUrl: './appointments.component.scss',
})
export class AppointmentsComponent implements OnDestroy {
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
  private unsub$ = new Subject<void>();

  #appointmentsService = inject(AppointmentService);
  #filesService = inject(FilesService);
  #authService = inject(AuthService);
  #logger = inject(LoggerService);
  #spinner = inject(NgxSpinnerService);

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
    this.unsub$.next();

    this.#spinner.show('spinnerFullScreen');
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

  protected onPageChange({ page, size }: any) {
    this._getAppointments(
      this.#authService.userSnapshot?.userFullData?.id || '',
      (this.appointmentStatusSelected || '').toString(),
      page,
      size
    );
  }

  selectAppointment(item: any) {
    this.appointmentSelected = item;
  }

  private _loadCustomerPhotos(appointments: Appointment[]): void {
    appointments.forEach((appointment) => {
      // Inicializa o estado de carregamento da foto
      appointment.customer.photoLoading = true;

      if (appointment.customer.photo) {
        this.#filesService
          .getImageByHash(appointment.customer.photo)
          .pipe(
            takeUntil(this.unsub$),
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

  ngOnDestroy(): void {
    this.unsub$.next();
    this.unsub$.complete();
  }
}
