import { Routes } from '@angular/router';
import { ProviderProfileComponent } from './provider-profile.component';
import { ViewProfileComponent } from './components/view-profile/view-profile.component';
import { Role } from '../../../shared/enums/role';
import { RoleGuard } from '../../../core/guards/role.guard';

export const PROVIDER_PROFILE_ROUTES: Routes = [{
    path: '',
    component: ProviderProfileComponent,
    providers: [],
    children: [
        {
            path: '',
            pathMatch: 'full',
            redirectTo: 'view'
        },
        {
            path: 'view',
            component: ViewProfileComponent
        },
        {
            path: 'view/:id',
            component: ViewProfileComponent,
            canActivate: [RoleGuard],
            data: { roles: [Role.ADMIN] }
        }
    ]
}];
