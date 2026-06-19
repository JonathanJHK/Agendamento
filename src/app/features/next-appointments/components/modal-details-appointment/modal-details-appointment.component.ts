import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { Appointment } from '../../../../core/model/appointments.model';
import { ImagePaths } from '../../../../shared/enums/image-paths.enum';
import { Address } from '../../../../core/model/address.model';

@Component({
  selector: 'app-modal-details-appointment',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './modal-details-appointment.component.html',
  styleUrl: './modal-details-appointment.component.scss'
})
export class ModalDetailsAppointmentComponent {
  @Input() appointment: Appointment = {} as Appointment;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(this._visible);
  }
  @Output() visibleChange = new EventEmitter<boolean>();

  private _visible: boolean = false;

  protected imagePath: typeof ImagePaths = ImagePaths;

  protected getGoogleMapsLink(fullAddress: Address): string {
    const formattedAddress = `${fullAddress.street}, ${fullAddress.number} - ${fullAddress.neighborhood || ''}, ${fullAddress.city}, ${fullAddress.state}, ${fullAddress.country}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formattedAddress)}`;
  }

  protected onClose() : void {
    this.visible = false;
  }
}
