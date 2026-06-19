import { Component, Input } from '@angular/core';
import { ProfessionalFullDataPayload } from '../../../../../../../core/model/professional.model';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { AdminFullDataPayload } from '../../../../../../../core/model/admin.model';
import { Role } from '../../../../../../../shared/enums/role';

@Component({
  selector: 'app-specialty',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './specialty.component.html',
  styleUrl: './specialty.component.scss'
})
export class SpecialtyComponent {

  @Input({ required: true }) user!: ProfessionalFullDataPayload | AdminFullDataPayload | null;
  @Input({ required: true }) roleUser!: string;

  isProfessional(): boolean {
    return this.roleUser === Role.PROFESSIONAL;
  }

  isAdmin(): boolean {
    return this.roleUser === Role.ADMIN;
  }

  get professionalUser(): ProfessionalFullDataPayload | null {
    if (this.isProfessional()) {
      return this.user as ProfessionalFullDataPayload;
    }
    return null;
  }

  trackBySpecialty(index: number, specialty: any): any {
    return specialty ? specialty.id : null;
  }

}
