import { Routes } from '@angular/router';
import {CustomerProfileComponent} from "./customer-profile.component";

export const CUSTOMER_PROFILE_ROUTES: Routes = [{
    path: 'view/:id',
    component: CustomerProfileComponent,
    providers: [],
}];
