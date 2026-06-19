import { Component } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-bank-admin',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './bank-admin.component.html',
  styleUrl: './bank-admin.component.scss'
})
export class BankAdminComponent {

}
