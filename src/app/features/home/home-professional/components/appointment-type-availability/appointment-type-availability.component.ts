import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProfessionalFullDataPayload } from '../../../../../core/model/professional.model';
import { AuthService } from '../../../../../shared/services/auth.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-appointment-type-availability',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './appointment-type-availability.component.html',
  styleUrl: './appointment-type-availability.component.scss'
})
export class AppointmentTypeAvailabilityComponent {

  #authService = inject(AuthService);
  #router = inject(Router);
  #logger = inject(LoggerService);

  atHome: boolean = false;
  onSite: boolean = false;
  online: boolean = false;

  constructor() {
    this._getTypeAvailability();
  }

  protected navigateToServiceConfig(): void {
    this.#router.navigate(['/professional/service-config/residence']);
  }

  private _getTypeAvailability() {
    this.#authService.getUserFullData().subscribe({
      next: (response) => {
        this.atHome = (response as ProfessionalFullDataPayload)?.atHome || false;
        this.onSite = (response as ProfessionalFullDataPayload)?.onSite || false;
        this.online = (response as ProfessionalFullDataPayload)?.online || false;

        this.#logger.info('AppointmentTypeAvailabilityComponent: ', 'User Full Data for type availability', response);
      }, error: (error) => {
        this.#logger.error('AppointmentTypeAvailabilityComponent: ', 'User Full Data for type availability', error);
      }
    })
  }

  buttonSwitch(){
    this.atHome = !this.atHome;
  }

}
