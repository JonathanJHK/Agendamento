import { Component, Input } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-payment-table',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './payment-table.component.html',
  styleUrl: './payment-table.component.scss'
})
export class PaymentTableComponent {
  @Input() transactions: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;


  protected onPageChange(event: any) {
  }

}
