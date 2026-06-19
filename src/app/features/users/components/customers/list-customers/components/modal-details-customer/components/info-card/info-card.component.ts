import { Component, Input } from '@angular/core';
import { SharedModule } from '../../../../../../../../../shared/shared.module';
import { Customer } from '../../../../../../../../../core/model/customer.model';
import { ImagePaths } from '../../../../../../../../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-info-card',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './info-card.component.html',
  styleUrl: './info-card.component.scss'
})
export class InfoCardComponent {
  @Input() customer: Customer = {} as Customer;

  protected imagePath: typeof ImagePaths = ImagePaths;

}
