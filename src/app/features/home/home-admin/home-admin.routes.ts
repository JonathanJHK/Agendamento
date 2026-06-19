import { Routes } from '@angular/router';
import { HomeAdminComponent } from './home-admin.component';

export const HOME_ADMIN_ROUTES: Routes = [{
    path: '',
    component: HomeAdminComponent,
    providers: [],
    children: []
}];
