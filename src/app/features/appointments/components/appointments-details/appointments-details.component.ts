import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Appointment } from '../../../../core/model/appointments.model';
import { SharedModule } from '../../../../shared/shared.module';
import { Address } from '../../../../core/model/address.model';

@Component({
  selector: 'app-appointments-details',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './appointments-details.component.html',
  styleUrl: './appointments-details.component.scss',
})
export class AppointmentsDetailsComponent implements OnChanges {
  @Input()
  appointmentSelected: Appointment | null = null;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['appointmentSelected']) {
      this.appointmentSelected = null;
      setTimeout(() => {
        this.appointmentSelected = changes['appointmentSelected'].currentValue;
      }, 500);
    }
  }

  protected getGoogleMapsLink(fullAddress: Address): string {
    const formattedAddress = `${fullAddress.street}, ${fullAddress.number} - ${
      fullAddress.neighborhood || ''
    }, ${fullAddress.city}, ${fullAddress.state}, ${fullAddress.country}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      formattedAddress
    )}`;
  }
}
