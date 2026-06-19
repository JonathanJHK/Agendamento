import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { catchError, finalize, forkJoin, map, Observable, of, tap } from 'rxjs';
import {
  Appointment,
  AppointmentsPayload,
} from '../../../core/model/appointments.model';
import { StatisticsProfessionalDataPayload } from '../../../core/model/statistic.model';
import { ImagePaths } from '../../../shared/enums/image-paths.enum';
import { AppointmentService } from '../../../shared/services/appointment.service';
import { AuthService } from '../../../shared/services/auth.service';
import { FilesService } from '../../../shared/services/files.service';
import { LoggerService } from '../../../shared/services/logger.service';
import { StatisticService } from '../../../shared/services/statistic.service';
import { SharedModule } from '../../../shared/shared.module';
import { AppointmentTypeAvailabilityComponent } from './components/appointment-type-availability/appointment-type-availability.component';
import { AverageRatingChartComponent } from './components/average-rating-chart/average-rating-chart.component';
import { CardInfoComponent } from './components/card-info/card-info.component';
import { ChatNotificationComponent } from './components/chat-notification/chat-notification.component';
import { ListNextAppointmentsComponent } from './components/list-next-appointments/list-next-appointments.component';

@Component({
  selector: 'app-home-professional',
  standalone: true,
  imports: [
    SharedModule,
    AppointmentTypeAvailabilityComponent,
    AverageRatingChartComponent,
    CardInfoComponent,
    ChatNotificationComponent,
    ListNextAppointmentsComponent,
  ],
  templateUrl: './home-professional.component.html',
  styleUrl: './home-professional.component.scss',
})
export class HomeProfessionalComponent {
  protected statisticsData: StatisticsProfessionalDataPayload =
    {} as StatisticsProfessionalDataPayload;
  protected appointments$: Observable<Appointment[]> = new Observable<
    Appointment[]
  >();

  protected allData$: Observable<{
    statistics: StatisticsProfessionalDataPayload;
    appointments: AppointmentsPayload;
  }> = new Observable<{
    statistics: StatisticsProfessionalDataPayload;
    appointments: AppointmentsPayload;
  }>();

  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #authService = inject(AuthService);
  #statisticService = inject(StatisticService);
  #appointmentsService = inject(AppointmentService);
  #messageService = inject(MessageService);
  #filesService = inject(FilesService);
  #destroyRef = inject(DestroyRef);

  constructor() {
    this._fetchAllData();
  }

  private _fetchAllData(): void {
    this.#spinner.show('spinnerFullScreen');

    this.allData$ = forkJoin({
      statistics: this.#statisticService.getStatisticsProfessional(
        this.#authService.userSnapshot?.userFullData?.id || ''
      ),
      appointments: this.#appointmentsService.getAppointmentsAfterNow(
        this.#authService.userSnapshot?.userFullData?.id || '',
        1,
        5
      ),
    }).pipe(
      tap(({ statistics, appointments }) => {
        this._loadCustomerPhotos(appointments.appointments);

        this.#logger.info(
          'HomeProfessionalComponent: ',
          'Professional Statistics\n',
          statistics
        );
        this.#logger.info(
          'HomeProfessionalComponent: ',
          'List Next Appointments\n',
          appointments
        );
      }),
      catchError((error) => {
        this.#logger.error(
          'HomeProfessionalComponent: ',
          'Fetch All Data\n',
          error
        );
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Error',
          detail:
            'Ocorreu um erro ao carregar os dados. Por favor, tente novamente ou entre em contato com o suporte.',
        });
        this.#spinner.hide('spinnerFullScreen');
        return of({
          appointments: {} as AppointmentsPayload,
          statistics: {} as StatisticsProfessionalDataPayload,
        });
      }),
      finalize(() => this.#spinner.hide('spinnerFullScreen'))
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
            takeUntilDestroyed(this.#destroyRef),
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
}
