import { Component, inject, ViewChild } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CalendarOptions, EventClickArg, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { TranslateService } from '@ngx-translate/core';
import allLocales from '@fullcalendar/core/locales-all';
import { Appointment } from '../../core/model/appointments.model';
import { ImagePaths } from '../../shared/enums/image-paths.enum';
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
import { AppointmentService } from '../../shared/services/appointment.service';
import { FilesService } from '../../shared/services/files.service';
import { LoggerService } from '../../shared/services/logger.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { APPOINTMENT_STATUS } from '../../shared/constants/appointment-status.constants';
import { AuthService } from '../../shared/services/auth.service';
import { FullCalendarComponent } from '@fullcalendar/angular';
import moment from 'moment';
import { ModalDetailsAppointmentComponent } from '../next-appointments/components/modal-details-appointment/modal-details-appointment.component';

@Component({
  selector: 'app-event-calendar',
  standalone: true,
  imports: [SharedModule, ModalDetailsAppointmentComponent],
  templateUrl: './event-calendar.component.html',
  styleUrl: './event-calendar.component.scss',
})
export class EventCalendarComponent {
  @ViewChild('fullCalendar') calendarComponent!: FullCalendarComponent;

  protected loading: boolean = true;
  protected visibleModal: boolean = false;
  protected appointmentSelected: Appointment = {} as Appointment;
  protected appointmentOptions: any[] = APPOINTMENT_STATUS.filter(
    (status) => status.value !== 'Concluído' && status.value !== 'Cancelado'
  );
  protected appointmentStatusSelected: any = this.appointmentOptions[0].value;

  #appointmentsService = inject(AppointmentService);
  #authService = inject(AuthService);
  #filesService = inject(FilesService);
  #logger = inject(LoggerService);
  #spinner = inject(NgxSpinnerService);
  #translateService = inject(TranslateService);

  private _userLang =
    this.#translateService.getBrowserCultureLang()?.toLocaleLowerCase() ||
    'pt-br';
  private _unsub$ = new Subject<void>();
  private listAppointments: Appointment[] = [];

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin],
    initialView: 'dayGridMonth',
    headerToolbar: {
      left: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
      right: 'prev,today,next title',
    },
    locales: allLocales,
    locale: this._userLang,
    eventClick: this._handleDateClick.bind(this),
    weekends: true,
    displayEventEnd: true,
    navLinks: true,
    height: 'auto',
    events: [],
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },
  };
  eventsPromise: Promise<EventInput[]> = Promise.resolve([]);

  ngOnInit() {
    this._getAppointments(
      this.#authService.userSnapshot?.userFullData?.id || '',
      this.appointmentStatusSelected.toString() || '',
      0,
      9999999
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
    this.#appointmentsService
      .getAppointmentsByProfessionalIdAndStatus(staffId, statusName, page, size)
      .pipe(
        tap((response) => {
          this.listAppointments = response.appointments;
          this._loadCustomerPhotos(this.listAppointments);
          this._setEventCalendar(this.listAppointments);
          this.#logger.info(
            'EventCalendarComponent: ',
            'List of next appointments \n',
            response
          );
        }),
        catchError((error) => {
          this.#logger.error(
            'EventCalendarComponent: ',
            'List of next appointments \n',
            error
          );
          return of({ appointments: [], totalElements: 0 });
        }),
        finalize(() => {
          this.#spinner.hide('spinnerFullScreen');
          this.loading = false;
        })
      )
      .subscribe();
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
                'EventCalendarComponent: ',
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

  // Trata o clique no calendário
  private _handleDateClick(arg: EventClickArg): void {
    this.appointmentSelected = arg.event.extendedProps as Appointment;
    this._openModalDetails();
  }

  // Adiciona os eventos ao calendário
  private _setEventCalendar(appointments: Appointment[]): void {
    const calendarApi = this.calendarComponent.getApi();
    appointments.forEach((appointment) => {
      calendarApi.addEvent({
        title: appointment.customer.name,
        start: this._convertToDate(appointment.startDateTimeAppointment),
        end: this._convertToDate(appointment.endDateTimeAppointment),
        extendedProps: appointment,
      });
    });
  }

  // Converte a data para o formato correto
  private _convertToDate(date: string | null): Date | string {
    if (!date) return '';
    // Converter a data para o formato correto
    const momentWithOffset = moment(date, 'DD/MM/YYYY HH:mm:ssZ').utcOffset(
      date.slice(-6)
    );

    // Aplicar o timezone correto (dinâmico ou fixo)
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; // Ou algum salvo no perfil do usuário
    const convertedDate = momentWithOffset.utcOffset(userTimeZone).toDate();

    return convertedDate;
  }

  private _openModalDetails() : void {
    this.visibleModal = true;
  }

  ngOnDestroy(): void {
    this._unsub$.next();
    this._unsub$.complete();
  }
}
