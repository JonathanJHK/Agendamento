import { Routes } from '@angular/router';
import { ViewProfessionalsListComponent } from './components/professionals/view-professionals-list/view-professionals-list.component';
import { UsersComponent } from './users.component';
import { NewProfessionalsComponent } from './components/professionals/new-professionals/new-professionals.component';
import { NewEstablishmentComponent } from './components/establishment/new-establishment/new-establishment.component';
import { ListCustomersComponent } from './components/customers/list-customers/list-customers.component';

export const USERS_ROUTES: Routes = [{
    path: '',
    component: UsersComponent,
    providers: [],
    children: [
        {
            path: '',
            pathMatch: 'full',
            redirectTo: 'professionals/list'
        },
        {
            path: 'professionals/list',
            component: ViewProfessionalsListComponent
        },
        {
            path: 'professional/new',
            component: NewProfessionalsComponent
        },
        {
            path: 'establishment/new',
            component: NewEstablishmentComponent
        },
        {
            path: 'customers/list',
            component: ListCustomersComponent
        }
    ]
}];
