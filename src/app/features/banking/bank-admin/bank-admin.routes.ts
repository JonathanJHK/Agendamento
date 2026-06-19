import { Routes } from '@angular/router';
import { BankAdminComponent } from './bank-admin.component';
import { RegisterBankComponent } from './components/register-bank/register-bank.component';
import { ViewBankComponent } from './components/view-bank/view-bank.component';
import { bankAdminRedirectGuard } from '../../../core/guards/bank-admin-redirect.guard';

export const BANK_ADMIN_ROUTES: Routes = [{
  path: '',
  component: BankAdminComponent,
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
      canActivate: [bankAdminRedirectGuard],
    },
    {
      path: 'view',
      component: ViewBankComponent,
      canActivate: [bankAdminRedirectGuard],
    },
  ]
}];
