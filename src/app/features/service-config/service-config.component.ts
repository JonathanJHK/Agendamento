import { Component } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-service-config',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './service-config.component.html',
  styleUrl: './service-config.component.scss'
})
export class ServiceConfigComponent {

}
