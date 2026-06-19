import { Component, inject, input, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Appointment } from '../../../../../core/model/appointments.model';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-list-next-appointments',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './list-next-appointments.component.html',
  styleUrl: './list-next-appointments.component.scss',
})
export class ListNextAppointmentsComponent {
  listNextAppointments = input.required<Appointment[]>();

  #router = inject(Router);

  constructor() { }

  protected goToAppointments(): void {
    this.#router.navigate(['/professional/appointments']);
  }
}
