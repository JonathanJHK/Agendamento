import { Routes } from '@angular/router';
import { ServiceAreaComponent } from './service-area.component';
import { NewServiceComponent } from './components/new-service/new-service.component';

export const SERVICE_AREA_ROUTES: Routes = [{
    path: '',
    component: ServiceAreaComponent,
    providers: [],
    children: [
        {
            path: '',
            pathMatch: 'full',
            redirectTo: 'new'
        },
        // {
        //     path: 'view',
        //     component: ViewProfessionalsListComponent
        // },
        {
            path: 'new',
            component: NewServiceComponent
        },
        // {
        //     path: 'flight-edit/:id',
        //     component: FlightEditComponent
        // }
    ]
}];