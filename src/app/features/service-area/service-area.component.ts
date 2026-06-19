import { Component } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-service-area',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './service-area.component.html',
  styleUrl: './service-area.component.scss'
})
export class ServiceAreaComponent {

}
