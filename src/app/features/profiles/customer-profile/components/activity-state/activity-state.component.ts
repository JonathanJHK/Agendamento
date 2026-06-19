import { SharedModule } from '../../../../../shared/shared.module';
import { Component, Input } from '@angular/core';
import { Customer } from '../../../../../core/model/customer.model';

@Component({
  selector: 'app-activity-state',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './activity-state.component.html',
  styleUrl: './activity-state.component.scss',
})
export class ActivityStateComponent {
  @Input({ required: true }) user!: Customer | null;

  ngOnInit() {}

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
}
