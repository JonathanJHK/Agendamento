import { Routes } from '@angular/router';
import { BankProfessionalComponent } from './bank-professional.component';
import { RegisterBankComponent } from './components/register-bank/register-bank.component';
import { ViewBankComponent } from './components/view-bank/view-bank.component';
import { bankRedirectGuard } from '../../../core/guards/bank-redirect.guard';

export const BANK_PROFESSIONAL_ROUTES: Routes = [{
  path: '',
  component: BankProfessionalComponent,
  providers: [],
  children: [
    {
      path: '',
      redirectTo: 'register',
      pathMatch: 'full'
    },
    {
      path: 'register',
      component: RegisterBankComponent,
      canActivate: [bankRedirectGuard],
    },
    {
      path: 'view',
      component: ViewBankComponent,
      canActivate: [bankRedirectGuard],
    },
  ]
}];
