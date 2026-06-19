import { Component } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-new-professionals',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './new-professionals.component.html',
  styleUrl: './new-professionals.component.scss'
})
export class NewProfessionalsComponent {

  category = [
    { name: 'Especialidade 1', code: '1' },
    { name: 'Especialidade 2', code: '2' },
    { name: 'Especialidade 3', code: '3' },
    { name: 'Especialidade 4', code: '4' },
    { name: 'Especialidade 5', code: '5' }
  ];

}
