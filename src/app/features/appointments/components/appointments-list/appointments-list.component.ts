import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  Appointment,
  AppointmentsPayload,
} from '../../../../core/model/appointments.model';
import { Pagination } from '../../../../shared/interfaces/pagination.interface';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-appointments-list',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './appointments-list.component.html',
  styleUrl: './appointments-list.component.scss',
})
export class AppointmentsListComponent {
  @Input()
  set listNextAppointments(appointmentsPayload: AppointmentsPayload | null) {
    if (appointmentsPayload) {
      this.listDataAppointments = appointmentsPayload.appointments;
      this.pagination.totalElements = appointmentsPayload.totalElements;
      if (appointmentsPayload.appointments) {
        if (appointmentsPayload.appointments.length > 0) {
          this.appointmentSelected = appointmentsPayload.appointments[0];
        }
      }
    }
  }
  @Input()
  pagination: Pagination = {
    first: 0,
    rows: 7,
    totalElements: 0,
  } as Pagination;

  @Output()
  onAppointmentSelected = new EventEmitter<any>();
  @Output()
  onPageChange = new EventEmitter<any>();

  protected listDataAppointments: Appointment[] = [];
  protected appointmentSelected: any = null;

  constructor() {}

  selectAppointment(item: any) {
    this.appointmentSelected = item;
    this.onAppointmentSelected.emit(item);
  }

  pageChange(event: any) {
    const pageEmited = {
      page: event.first / event.rows,
      size: event.rows,
    };
    this.onPageChange.emit(pageEmited);
  }
}
