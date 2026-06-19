import { Component, input } from '@angular/core';
import { StatisticsProfessionalDataPayload } from '../../../../../core/model/statistic.model';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-card-info',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './card-info.component.html',
  styleUrl: './card-info.component.scss',
})
export class CardInfoComponent {
  statisticsData = input<StatisticsProfessionalDataPayload>();
}
