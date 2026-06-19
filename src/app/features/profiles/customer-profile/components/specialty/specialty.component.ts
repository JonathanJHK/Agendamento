import { Component, Input } from '@angular/core';
import { Customer } from '../../../../../core/model/customer.model';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-specialty',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './specialty.component.html',
  styleUrl: './specialty.component.scss',
})
export class SpecialtyComponent {
  @Input({ required: true }) user!: Customer | null;
}
