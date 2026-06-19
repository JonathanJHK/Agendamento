import { Component, EventEmitter, Output } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-payment-filter',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './payment-filter.component.html',
  styleUrl: './payment-filter.component.scss'
})
export class PaymentFilterComponent {
  @Output() dateRangeSelected = new EventEmitter<{ startDate: Date; endDate: Date }>();
  selectedDates: Date[] = []; // Array para armazenar a data inicial e final

  onDateRangeChange() {
    if (this.selectedDates?.length === 2) {
      const [startDate, endDate] = this.selectedDates;
      this.dateRangeSelected.emit({ startDate, endDate });
    }
  }
}
