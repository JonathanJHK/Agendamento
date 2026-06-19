import { Component } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-new-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './new-service.component.html',
  styleUrl: './new-service.component.scss'
})
export class NewServiceComponent {

  local = [
    { name: 'Local 1', code: '1' },
    { name: 'Local 2', code: '2' },
    { name: 'Local 3', code: '3' },
    { name: 'Local 4', code: '4' },
    { name: 'Local 5', code: '5' }
  ];

}
