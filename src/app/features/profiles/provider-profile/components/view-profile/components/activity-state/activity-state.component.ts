import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { ProfessionalFullDataPayload } from '../../../../../../../core/model/professional.model';
import { AdminFullDataPayload } from '../../../../../../../core/model/admin.model';
import { Role } from '../../../../../../../shared/enums/role';
import { AuthService } from '../../../../../../../shared/services/auth.service';
import { ProfessionalService } from '../../../../../../../shared/services/professional.service';
import { LoggerService } from '../../../../../../../shared/services/logger.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-activity-state',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './activity-state.component.html',
  styleUrl: './activity-state.component.scss'
})
export class ActivityStateComponent {

  @Input({ required: true }) user!: ProfessionalFullDataPayload | AdminFullDataPayload | null;
  @Input({ required: true }) roleUser!: string;
  @Output() onStatusChange = new EventEmitter<boolean>();

  permission_approval: boolean = false;

  #authService = inject(AuthService);
  #professionalService = inject(ProfessionalService);
  #logger = inject(LoggerService);
  #messageService = inject(MessageService);

  activities = [{
    id: 1,
    date: '01/01/2000',
    status: 'Aguardando',
  }];

  ngOnInit() {
    this.permissionApproval();
  }

  getStatusSeverity(status: string) {
    switch (status) {
      case 'Aprovado':
        return 'success';
      case 'Aguardando Aprovação':
        return 'warning';
      case 'Desaprovado':
        return 'danger';
      default:
        return 'info';
    }
  }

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

  permissionApproval() {
    if (this.#authService.userSnapshot?.role === Role.ADMIN) {
      this.permission_approval = true;
    }
  }

}
