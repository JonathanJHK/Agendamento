import { Component } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-new-establishment',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './new-establishment.component.html',
  styleUrl: './new-establishment.component.scss'
})
export class NewEstablishmentComponent {

  category = [
    { name: 'Categoria 1', code: '1' },
    { name: 'Categoria 2', code: '2' },
    { name: 'Categoria 3', code: '3' },
    { name: 'Categoria 4', code: '4' },
    { name: 'Categoria 5', code: '5' }
  ];

}
