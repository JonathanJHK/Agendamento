import { Component, input } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-average-rating-chart',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './average-rating-chart.component.html',
  styleUrl: './average-rating-chart.component.scss'
})
export class AverageRatingChartComponent {
  avarage_rating = input<number>(0.0);

  constructor() {
  }

}
